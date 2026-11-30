"""
Model Loader for Real Deep Learning Inference.
Loads model.keras, tokenizer.pkl, and config.json from artifacts/.
Defines custom Attention layer compatible with Keras / TensorFlow.
Falls back safely if artifacts or TensorFlow are missing.
"""

import os
import sys
import json
import pickle
from typing import Dict, Any, Optional, Tuple

ARTIFACTS_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "artifacts")
)

# Custom Attention Layer placeholder
AttentionLayer = None

def _register_attention_layer():
    """Dynamically register custom Attention layer with Keras when TensorFlow is available."""
    global AttentionLayer
    if AttentionLayer is not None:
        return AttentionLayer

    try:
        import tensorflow as tf
        from tensorflow.keras.layers import Layer

        @tf.keras.utils.register_keras_serializable(package="CustomLayers", name="Attention")
        class Attention(Layer):
            """
            Custom Bahdanau-style Attention layer for BiLSTM outputs.
            Computes attention distribution over sequence time-steps.
            """
            def __init__(self, **kwargs):
                super(Attention, self).__init__(**kwargs)

            def build(self, input_shape):
                # input_shape: (batch_size, seq_len, features)
                feature_dim = input_shape[-1]
                self.W = self.add_weight(
                    name="attention_weight",
                    shape=(feature_dim, 1),
                    initializer="glorot_uniform",
                    trainable=True,
                )
                self.b = self.add_weight(
                    name="attention_bias",
                    shape=(1,),
                    initializer="zeros",
                    trainable=True,
                )
                super(Attention, self).build(input_shape)

            def call(self, inputs, **kwargs):
                # inputs shape: (batch_size, seq_len, feature_dim)
                # Compute raw score e_t = tanh(x * W + b)
                score = tf.nn.tanh(tf.matmul(inputs, self.W) + self.b)  # (batch_size, seq_len, 1)
                attention_weights = tf.nn.softmax(score, axis=1)          # (batch_size, seq_len, 1)
                context_vector = inputs * attention_weights              # (batch_size, seq_len, feature_dim)
                context_vector = tf.reduce_sum(context_vector, axis=1)    # (batch_size, feature_dim)
                return context_vector

            def compute_output_shape(self, input_shape):
                return (input_shape[0], input_shape[-1])

            def get_config(self):
                return super(Attention, self).get_config()

        AttentionLayer = Attention
        return AttentionLayer
    except Exception as e:
        sys.stderr.write(f"[ModelLoader] TensorFlow Attention layer registration skipped: {e}\n")
        sys.stderr.flush()
        return None


class DeepLearningModel:
    """Manages loading and real inference using the trained BiLSTM + Attention model."""

    def __init__(self, artifacts_dir: str = ARTIFACTS_DIR):
        self.artifacts_dir = artifacts_dir
        self.model = None
        self.tokenizer = None
        self.config = {}
        self.max_len = 300
        self.threshold = 0.50
        self.is_loaded = False
        self.load_error = None
        self._load()

    def _load(self):
        """Attempts to load model, tokenizer, and config."""
        model_path = os.path.join(self.artifacts_dir, "model.keras")
        tokenizer_path = os.path.join(self.artifacts_dir, "tokenizer.pkl")
        config_path = os.path.join(self.artifacts_dir, "config.json")

        if not (os.path.exists(model_path) and os.path.exists(tokenizer_path) and os.path.exists(config_path)):
            self.load_error = "Model artifacts missing in artifacts/ directory."
            self.is_loaded = False
            return

        try:
            import tensorflow as tf
            from tensorflow.keras.preprocessing.sequence import pad_sequences
            self.pad_sequences = pad_sequences

            # Register custom Attention layer
            attention_cls = _register_attention_layer()

            # Load configuration
            with open(config_path, "r", encoding="utf-8") as f:
                self.config = json.load(f)
                self.max_len = int(self.config.get("max_sequence_length", 300))
                self.threshold = float(self.config.get("threshold", 0.50))

            # Load Tokenizer
            with open(tokenizer_path, "rb") as f:
                self.tokenizer = pickle.load(f)

            # Load Keras Model
            custom_objects = {"Attention": attention_cls} if attention_cls else {}
            self.model = tf.keras.models.load_model(model_path, custom_objects=custom_objects)
            self.is_loaded = True
            sys.stderr.write(f"[ModelLoader] Model successfully loaded from {model_path}\n")
            sys.stderr.flush()

        except ImportError as e:
            self.load_error = f"TensorFlow not installed: {str(e)}"
            self.is_loaded = False
            sys.stderr.write(f"[ModelLoader] {self.load_error}\n")
            sys.stderr.flush()
        except Exception as e:
            self.load_error = f"Failed to load model artifacts: {str(e)}"
            self.is_loaded = False
            sys.stderr.write(f"[ModelLoader] {self.load_error}\n")
            sys.stderr.flush()

    def predict(self, text: str) -> Dict[str, Any]:
        """Runs deep learning inference on the provided text."""
        if not self.is_loaded or self.model is None or self.tokenizer is None:
            raise RuntimeError("Real model is not loaded. Cannot run deep learning prediction.")

        clean_text = (text or "").strip().lower()
        sequences = self.tokenizer.texts_to_sequences([clean_text])
        padded = self.pad_sequences(sequences, maxlen=self.max_len, padding="post", truncating="post")

        raw_output = self.model.predict(padded, verbose=0)
        
        # Handle single vs multi-output models
        attention_weights = None
        if isinstance(raw_output, list) and len(raw_output) >= 2:
            pred_val = float(raw_output[0][0][0])
            attention_weights = raw_output[1][0]  # shape: (seq_len,)
        elif isinstance(raw_output, list):
            pred_val = float(raw_output[0][0][0])
        else:
            pred_val = float(raw_output[0][0])

        fake_prob = round(pred_val, 4)
        label = "FAKE" if fake_prob >= self.threshold else "REAL"
        confidence = round(max(fake_prob, 1.0 - fake_prob), 4)

        # Map sequence tokens back to words and attention weights
        words = clean_text.split()
        token_attentions = []
        if attention_weights is not None:
            for idx, word in enumerate(words[:len(attention_weights)]):
                w_val = float(attention_weights[idx])
                token_attentions.append({"token": word, "weight": round(w_val, 5)})
        else:
            # Equal base distribution if model layer did not expose intermediate weights directly
            w_val = round(1.0 / max(len(words[:50]), 1), 4)
            for word in words[:50]:
                token_attentions.append({"token": word, "weight": w_val})

        top_highlights = sorted(token_attentions, key=lambda x: x["weight"], reverse=True)[:10]

        return {
            "fakeProbability": fake_prob,
            "label": label,
            "confidenceScore": confidence,
            "attentionHighlights": top_highlights,
            "tokenAttentions": token_attentions[:50],
            "mockMode": False,
            "explanation": f"Deep Learning BiLSTM+Attention prediction (Model loaded from artifacts)."
        }
