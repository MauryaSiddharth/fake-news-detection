# Google Colab Model Training Guide

This guide explains how to train the **BiLSTM + Attention Deep Learning Model** on Google Colab using free cloud GPUs and export the artifacts to your local backend.

## Why Google Colab?
- Model training takes significant CPU/GPU compute and time on a laptop.
- Google Colab provides free access to high-performance NVIDIA GPUs (T4).
- The laptop only performs lightweight inference using the exported artifacts.

---

## Step-by-Step Training Instructions

### 1. Open Google Colab
1. Navigate to [Google Colab](https://colab.research.google.com/).
2. Click **Upload** and select `colab/train_model.ipynb` from this project.

### 2. Enable Free GPU Hardware Accelerator
1. In the top menu, go to **Runtime** > **Change runtime type**.
2. Select **T4 GPU** under Hardware accelerator.
3. Click **Save**.

### 3. Run the Training Pipeline
1. Click **Runtime** > **Run all** (or press `Ctrl + F9`).
2. The notebook will:
   - Download the fake news dataset.
   - Clean and preprocess the texts.
   - Tokenize and pad sequences to 300 words.
   - Build a Bidirectional LSTM with an Attention layer.
   - Train for 8 epochs with early stopping.
   - Plot confusion matrix, accuracy, precision, recall, and F1-score.
   - Save `model.keras`, `tokenizer.pkl`, and `config.json`.
   - Bundle them into `fake_news_artifacts.zip` and trigger an automatic browser download.

### 4. Transfer Artifacts to Local Backend
1. Extract `fake_news_artifacts.zip`.
2. Move the 3 files into your local project directory:
   ```
   fake-news/
   └── inference-service/
       └── artifacts/
           ├── model.keras
           ├── tokenizer.pkl
           └── config.json
   ```
3. Restart or start the backend (`npm run dev` in `server/`).
4. The Python inference worker will automatically detect the files and switch from **Mock Mode** to **Real Inference Mode**!
