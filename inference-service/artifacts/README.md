# Model Artifacts Directory

This folder holds the trained deep learning model artifacts downloaded from Google Colab:

1. `model.keras` - The trained BiLSTM + Attention Keras model.
2. `tokenizer.pkl` - The fitted Keras Tokenizer pickle file.
3. `config.json` - Configuration specifying `max_sequence_length`, `vocab_size`, `threshold`, etc.

## Instructions
1. Run `colab/train_model.ipynb` in Google Colab (with free GPU).
2. The notebook will train the model, evaluate metrics, and automatically offer a zip/direct download of these 3 files.
3. Place `model.keras`, `tokenizer.pkl`, and `config.json` into this folder (`inference-service/artifacts/`).
4. The Python inference worker will automatically detect these files on startup and switch from **Mock Mode** to **Real Inference Mode**.
