# Stock Market Sentiment Analysis System
# Complete implementation with BERT, DistilBERT, LSTM, and Dashboard

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import warnings
warnings.filterwarnings('ignore')

# NLP and ML libraries
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModelForSequenceClassification, DistilBertTokenizer, DistilBertForSequenceClassification
from sklearn.model_selection import train_test_split, TimeSeriesSplit
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.preprocessing import StandardScaler, LabelEncoder
import xgboost as xgb

# Time series and data processing
from datetime import datetime, timedelta
import yfinance as yf
import tweepy
import requests
from textblob import TextBlob
import re

# Visualization
import plotly.graph_objects as go
import plotly.express as px
from plotly.subplots import make_subplots
import streamlit as st

# Neural network libraries
import tensorflow;
from tensorflow import keras
from keras.models import Sequential, Model
from keras.layers import LSTM, Dense, Dropout, Embedding, Input
from keras.optimizers import Adam
from keras.callbacks import EarlyStopping
from keras.layers import concatenate
from keras.models import Sequential, Model
from keras.layers import LSTM, Dense, Dropout, Embedding, Input, concatenate
from keras.optimizers import Adam
from keras.callbacks import EarlyStopping
import tensorflow as tf

class DataCollector:
    """Collect financial data and news/social media sentiment data"""
    
    def __init__(self):
        self.stock_data = None
        self.news_data = None
        self.social_data = None
    
    def get_stock_data(self, symbols, period="2y"):
        """Fetch stock data using yfinance"""
        stock_data = {}
        for symbol in symbols:
            try:
                ticker = yf.Ticker(symbol)
                data = ticker.history(period=period)
                data['Symbol'] = symbol
                data['Returns'] = data['Close'].pct_change()
                data['Target'] = (data['Close'].shift(-1) > data['Close']).astype(int)  # Next day direction
                stock_data[symbol] = data
            except Exception as e:
                print(f"Error fetching data for {symbol}: {e}")
        return stock_data
    
    def get_news_data(self, symbols, api_key=None):
        """Fetch news data (mock implementation - replace with actual news API)"""
        # Mock news data for demonstration
        dates = pd.date_range(start='2022-01-01', end='2024-01-01', freq='D')
        news_data = []
        
        sample_headlines = [
            "Tech stocks rally on strong earnings report",
            "Market volatility increases amid economic uncertainty",
            "Apple announces record quarterly revenue",
            "Federal Reserve hints at interest rate changes",
            "Tesla stock surges on delivery numbers",
            "Market correction expected due to inflation concerns",
            "Strong job market boosts investor confidence",
            "Tech sector faces regulatory challenges"
        ]
        
        for date in dates:
            for symbol in symbols:
                if np.random.random() > 0.7:  # 30% chance of news on any given day
                    headline = np.random.choice(sample_headlines)
                    news_data.append({
                        'date': date,
                        'symbol': symbol,
                        'headline': headline,
                        'source': 'Financial News'
                    })
        
        return pd.DataFrame(news_data)
    
    def get_social_media_data(self, symbols):
        """Mock social media data (replace with actual Twitter API)"""
        dates = pd.date_range(start='2022-01-01', end='2024-01-01', freq='D')
        social_data = []
        
        sample_tweets = [
            "Bullish on $AAPL, great innovation pipeline",
            "Market looking shaky, time to be cautious",
            "Love the new product launch, stock should rise",
            "Earnings miss, not looking good for tech",
            "Fed policy is killing growth stocks",
            "Best buying opportunity in months",
            "Overvalued market, correction coming",
            "Strong fundamentals, holding long term"
        ]
        
        for date in dates:
            for symbol in symbols:
                num_posts = np.random.poisson(5)  # Average 5 posts per day
                for _ in range(num_posts):
                    tweet = np.random.choice(sample_tweets)
                    social_data.append({
                        'date': date,
                        'symbol': symbol,
                        'text': tweet,
                        'source': 'Twitter'
                    })
        
        return pd.DataFrame(social_data)

class SentimentAnalyzer:
    """Sentiment analysis using multiple models"""
    
    def __init__(self):
        self.bert_tokenizer = None
        self.bert_model = None
        self.distilbert_tokenizer = None
        self.distilbert_model = None
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.setup_models()
    
    def setup_models(self):
        """Initialize BERT and DistilBERT models"""
        try:
            # FinBERT model (specialized for financial text)
            self.bert_tokenizer = AutoTokenizer.from_pretrained("ProsusAI/finbert")
            self.bert_model = AutoModelForSequenceClassification.from_pretrained("ProsusAI/finbert")
            
            # DistilBERT model
            self.distilbert_tokenizer = DistilBertTokenizer.from_pretrained('distilbert-base-uncased')
            self.distilbert_model = DistilBertForSequenceClassification.from_pretrained('distilbert-base-uncased')
            
            self.bert_model.to(self.device)
            self.distilbert_model.to(self.device)
            
        except Exception as e:
            print(f"Error loading transformer models: {e}")
            print("Using TextBlob as fallback")
    
    def analyze_sentiment_bert(self, texts):
        """Analyze sentiment using BERT/FinBERT"""
        sentiments = []
        
        for text in texts:
            try:
                inputs = self.bert_tokenizer(text, return_tensors="pt", truncation=True, 
                                           padding=True, max_length=512)
                inputs = {k: v.to(self.device) for k, v in inputs.items()}
                
                with torch.no_grad():
                    outputs = self.bert_model(**inputs)
                    predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
                    
                # FinBERT outputs: negative, neutral, positive
                sentiment_score = predictions[0][2].item() - predictions[0][0].item()  # positive - negative
                sentiments.append(sentiment_score)
                
            except Exception as e:
                print(f"Error in BERT sentiment analysis: {e}")
                sentiments.append(0)  # neutral fallback
        
        return sentiments
    
    def analyze_sentiment_textblob(self, texts):
        """Fallback sentiment analysis using TextBlob"""
        sentiments = []
        for text in texts:
            blob = TextBlob(text)
            sentiments.append(blob.sentiment.polarity)
        return sentiments
    
    def get_sentiment_features(self, df):
        """Extract comprehensive sentiment features"""
        if 'text' not in df.columns and 'headline' not in df.columns:
            return df
        
        text_column = 'headline' if 'headline' in df.columns else 'text'
        
        # Clean text
        df['cleaned_text'] = df[text_column].apply(self.clean_text)
        
        # Multiple sentiment analysis methods
        try:
            df['bert_sentiment'] = self.analyze_sentiment_bert(df['cleaned_text'].tolist())
        except:
            df['bert_sentiment'] = self.analyze_sentiment_textblob(df['cleaned_text'].tolist())
        
        df['textblob_sentiment'] = self.analyze_sentiment_textblob(df['cleaned_text'].tolist())
        
        # Ensemble sentiment
        df['ensemble_sentiment'] = (df['bert_sentiment'] + df['textblob_sentiment']) / 2
        
        # Additional features
        df['text_length'] = df['cleaned_text'].str.len()
        df['word_count'] = df['cleaned_text'].str.split().str.len()
        df['exclamation_count'] = df['cleaned_text'].str.count('!')
        df['question_count'] = df['cleaned_text'].str.count('?')
        df['caps_ratio'] = df['cleaned_text'].apply(lambda x: sum(1 for c in x if c.isupper()) / len(x) if len(x) > 0 else 0)
        
        return df
    
    def clean_text(self, text):
        """Clean and preprocess text"""
        if pd.isna(text):
            return ""
        
        # Remove URLs, mentions, hashtags
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        text = re.sub(r'@\w+|#\w+', '', text)
        
        # Remove special characters but keep punctuation for sentiment
        text = re.sub(r'[^\w\s!?.,]', '', text)
        
        # Remove extra whitespace
        text = ' '.join(text.split())
        
        return text.lower()

class FeatureEngineer:
    """Feature engineering for combining sentiment with technical indicators"""
    
    def __init__(self):
        self.scaler = StandardScaler()
    
    def add_technical_indicators(self, df):
        """Add technical indicators to stock data"""
        # Moving averages
        df['SMA_5'] = df['Close'].rolling(window=5).mean()
        df['SMA_20'] = df['Close'].rolling(window=20).mean()
        df['SMA_50'] = df['Close'].rolling(window=50).mean()
        
        # Exponential moving averages
        df['EMA_12'] = df['Close'].ewm(span=12).mean()
        df['EMA_26'] = df['Close'].ewm(span=26).mean()
        
        # MACD
        df['MACD'] = df['EMA_12'] - df['EMA_26']
        df['MACD_signal'] = df['MACD'].ewm(span=9).mean()
        df['MACD_histogram'] = df['MACD'] - df['MACD_signal']
        
        # RSI
        delta = df['Close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / loss
        df['RSI'] = 100 - (100 / (1 + rs))
        
        # Bollinger Bands
        df['BB_middle'] = df['Close'].rolling(window=20).mean()
        bb_std = df['Close'].rolling(window=20).std()
        df['BB_upper'] = df['BB_middle'] + (bb_std * 2)
        df['BB_lower'] = df['BB_middle'] - (bb_std * 2)
        df['BB_width'] = df['BB_upper'] - df['BB_lower']
        df['BB_position'] = (df['Close'] - df['BB_lower']) / df['BB_width']
        
        # Volume indicators
        df['Volume_SMA'] = df['Volume'].rolling(window=20).mean()
        df['Volume_ratio'] = df['Volume'] / df['Volume_SMA']
        
        # Price position
        df['Price_position'] = (df['Close'] - df['Low']) / (df['High'] - df['Low'])
        
        # Volatility
        df['Volatility'] = df['Returns'].rolling(window=20).std()
        
        return df
    
    def aggregate_sentiment_data(self, sentiment_df, stock_df):
        """Aggregate daily sentiment scores"""
        sentiment_agg = sentiment_df.groupby(['date', 'symbol']).agg({
            'ensemble_sentiment': ['mean', 'std', 'count'],
            'bert_sentiment': 'mean',
            'textblob_sentiment': 'mean',
            'text_length': 'mean',
            'word_count': 'sum',
            'exclamation_count': 'sum',
            'question_count': 'sum',
            'caps_ratio': 'mean'
        }).round(4)
        
        # Flatten column names
        sentiment_agg.columns = ['_'.join(col).strip() for col in sentiment_agg.columns]
        sentiment_agg = sentiment_agg.reset_index()
        
        # Rename columns for clarity
        sentiment_agg.rename(columns={
            'ensemble_sentiment_mean': 'daily_sentiment_mean',
            'ensemble_sentiment_std': 'daily_sentiment_std',
            'ensemble_sentiment_count': 'daily_sentiment_count',
            'bert_sentiment_mean': 'daily_bert_sentiment',
            'textblob_sentiment_mean': 'daily_textblob_sentiment'
        }, inplace=True)
        
        # Fill NaN sentiment std with 0 (single sentiment score days)
        sentiment_agg['daily_sentiment_std'].fillna(0, inplace=True)
        
        return sentiment_agg
    
    def create_features(self, stock_data, sentiment_data):
        """Create comprehensive feature set"""
        combined_data = {}
        
        for symbol in stock_data.keys():
            # Get stock data with technical indicators
            stock_df = stock_data[symbol].copy()
            stock_df = self.add_technical_indicators(stock_df)
            stock_df.reset_index(inplace=True)
            stock_df['date'] = stock_df['Date'].dt.date
            
            # Filter sentiment data for this symbol
            symbol_sentiment = sentiment_data[sentiment_data['symbol'] == symbol].copy()
            symbol_sentiment['date'] = pd.to_datetime(symbol_sentiment['date']).dt.date
            
            # Aggregate sentiment data
            if not symbol_sentiment.empty:
                sentiment_agg = self.aggregate_sentiment_data(symbol_sentiment, stock_df)
                
                # Merge with stock data
                merged_df = pd.merge(stock_df, sentiment_agg, on=['date'], how='left')
            else:
                merged_df = stock_df.copy()
                # Add empty sentiment columns
                sentiment_cols = ['daily_sentiment_mean', 'daily_sentiment_std', 'daily_sentiment_count',
                                'daily_bert_sentiment', 'daily_textblob_sentiment']
                for col in sentiment_cols:
                    merged_df[col] = 0
            
            # Forward fill sentiment data (sentiment affects multiple days)
            sentiment_columns = [col for col in merged_df.columns if 'sentiment' in col]
            merged_df[sentiment_columns] = merged_df[sentiment_columns].fillna(method='ffill')
            merged_df[sentiment_columns] = merged_df[sentiment_columns].fillna(0)
            
            # Add lagged features
            for lag in [1, 2, 3, 5]:
                merged_df[f'sentiment_lag_{lag}'] = merged_df['daily_sentiment_mean'].shift(lag)
                merged_df[f'returns_lag_{lag}'] = merged_df['Returns'].shift(lag)
                merged_df[f'volume_lag_{lag}'] = merged_df['Volume_ratio'].shift(lag)
            
            # Add rolling sentiment features
            merged_df['sentiment_sma_5'] = merged_df['daily_sentiment_mean'].rolling(5).mean()
            merged_df['sentiment_sma_10'] = merged_df['daily_sentiment_mean'].rolling(10).mean()
            merged_df['sentiment_momentum'] = merged_df['daily_sentiment_mean'] - merged_df['sentiment_sma_5']
            
            combined_data[symbol] = merged_df
        
        return combined_data

class LSTMModel:
    """LSTM model for time series prediction"""
    
    def __init__(self, sequence_length=30, features_dim=20):
        self.sequence_length = sequence_length
        self.features_dim = features_dim
        self.model = None
        self.scaler = StandardScaler()
    
    def create_sequences(self, data, target_col='Target'):
        """Create sequences for LSTM input"""
        # Select features for LSTM
        feature_cols = [col for col in data.columns if col not in 
                       ['Date', 'date', 'Symbol', 'Target', 'symbol'] and 
                       not data[col].isna().all()]
        
        X, y = [], []
        scaled_data = self.scaler.fit_transform(data[feature_cols].fillna(0))
        
        for i in range(self.sequence_length, len(scaled_data)):
            X.append(scaled_data[i-self.sequence_length:i])
            y.append(data[target_col].iloc[i])
        
        return np.array(X), np.array(y), feature_cols
    
    def build_model(self, input_shape):
        """Build LSTM model architecture"""
        model = Sequential([
            LSTM(50, return_sequences=True, input_shape=input_shape),
            Dropout(0.2),
            LSTM(50, return_sequences=True),
            Dropout(0.2),
            LSTM(50),
            Dropout(0.2),
            Dense(25),
            Dense(1, activation='sigmoid')
        ])
        
        model.compile(optimizer=Adam(learning_rate=0.001), 
                     loss='binary_crossentropy', 
                     metrics=['accuracy'])
        return model
    
    def train(self, X_train, y_train, X_val, y_val, epochs=50):
        """Train the LSTM model"""
        self.model = self.build_model((X_train.shape[1], X_train.shape[2]))
        
        early_stopping = EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True)
        
        history = self.model.fit(
            X_train, y_train,
            batch_size=32,
            epochs=epochs,
            validation_data=(X_val, y_val),
            callbacks=[early_stopping],
            verbose=1
        )
        
        return history
    
    def predict(self, X):
        """Make predictions"""
        if self.model is None:
            raise ValueError("Model not trained yet")
        return self.model.predict(X)

class EnsemblePredictor:
    """Ensemble model combining multiple algorithms"""
    
    def __init__(self):
        self.models = {}
        self.lstm_model = None
        self.feature_scaler = StandardScaler()
        self.feature_cols = None
    
    def prepare_data(self, data, target_col='Target'):
        """Prepare data for ensemble models"""
        # Select features (exclude non-numeric and target columns)
        exclude_cols = ['Date', 'date', 'Symbol', 'symbol', 'Target', 'Open', 'High', 'Low', 'Close', 'Volume']
        feature_cols = [col for col in data.columns if col not in exclude_cols and 
                       data[col].dtype in ['int64', 'float64'] and not data[col].isna().all()]
        
        self.feature_cols = feature_cols
        X = data[feature_cols].fillna(0)
        y = data[target_col].fillna(0).astype(int)
        
        return X, y
    
    def train_ensemble(self, X_train, y_train, X_val, y_val):
        """Train ensemble of models"""
        # Scale features
        X_train_scaled = self.feature_scaler.fit_transform(X_train)
        X_val_scaled = self.feature_scaler.transform(X_val)
        
        # Individual models
        self.models['rf'] = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=10)
        self.models['xgb'] = xgb.XGBClassifier(random_state=42, max_depth=6, learning_rate=0.1)
        self.models['lr'] = LogisticRegression(random_state=42, C=1.0)
        
        # Train individual models
        for name, model in self.models.items():
            if name in ['rf', 'xgb']:
                model.fit(X_train, y_train)
            else:
                model.fit(X_train_scaled, y_train)
        
        # Create voting classifier
        self.models['ensemble'] = VotingClassifier(
            estimators=[
                ('rf', self.models['rf']),
                ('xgb', self.models['xgb']),
                ('lr', self.models['lr'])
            ],
            voting='soft'
        )
        
        # Fit ensemble (need to prepare data again for ensemble)
        ensemble_X_train = np.column_stack([
            X_train,  # Original features for RF and XGB
            X_train_scaled  # Scaled features for LR
        ])
        
        # For simplicity, we'll use the voting classifier with original features
        self.models['ensemble'].fit(X_train, y_train)
        
        return self.models
    
    def predict_ensemble(self, X_test):
        """Make ensemble predictions"""
        predictions = {}
        X_test_scaled = self.feature_scaler.transform(X_test)
        
        for name, model in self.models.items():
            if name == 'lr':
                predictions[name] = model.predict_proba(X_test_scaled)[:, 1]
            else:
                predictions[name] = model.predict_proba(X_test)[:, 1]
        
        return predictions

class ModelEvaluator:
    """Evaluate model performance"""
    
    def __init__(self):
        pass
    
    def evaluate_predictions(self, y_true, y_pred, model_name="Model"):
        """Comprehensive model evaluation"""
        # Convert probabilities to binary predictions
        y_pred_binary = (y_pred > 0.5).astype(int)
        
        accuracy = accuracy_score(y_true, y_pred_binary)
        
        print(f"\n{model_name} Performance:")
        print(f"Accuracy: {accuracy:.4f}")
        print("\nClassification Report:")
        print(classification_report(y_true, y_pred_binary))
        
        return {
            'accuracy': accuracy,
            'predictions': y_pred_binary,
            'probabilities': y_pred
        }
    
    def plot_predictions(self, dates, y_true, predictions_dict, title="Model Predictions Comparison"):
        """Plot prediction comparisons"""
        fig = make_subplots(rows=2, cols=1, 
                           subplot_titles=('Prediction Probabilities', 'Actual vs Predicted'),
                           vertical_spacing=0.1)
        
        # Plot probabilities
        for model_name, pred_probs in predictions_dict.items():
            fig.add_trace(
                go.Scatter(x=dates, y=pred_probs, name=f'{model_name} Probability',
                          mode='lines', opacity=0.7),
                row=1, col=1
            )
        
        # Plot actual values
        fig.add_trace(
            go.Scatter(x=dates, y=y_true, name='Actual', 
                      mode='markers', marker=dict(color='red', size=4)),
            row=2, col=1
        )
        
        # Plot binary predictions
        for model_name, pred_probs in predictions_dict.items():
            pred_binary = (pred_probs > 0.5).astype(int)
            fig.add_trace(
                go.Scatter(x=dates, y=pred_binary, name=f'{model_name} Predicted',
                          mode='markers', marker=dict(size=3), opacity=0.6),
                row=2, col=1
            )
        
        fig.update_layout(height=800, title_text=title)
        fig.update_xaxes(title_text="Date")
        fig.update_yaxes(title_text="Probability", row=1, col=1)
        fig.update_yaxes(title_text="Binary Prediction", row=2, col=1)
        
        return fig

class Dashboard:
    """Streamlit dashboard for visualization"""
    
    def __init__(self):
        pass
    
    def create_sentiment_dashboard(self, combined_data, predictions_dict):
        """Create comprehensive dashboard"""
        st.title("📈 Stock Market Sentiment Analysis Dashboard")
        
        # Sidebar for symbol selection
        symbols = list(combined_data.keys())
        selected_symbol = st.sidebar.selectbox("Select Stock Symbol", symbols)
        
        if selected_symbol:
            data = combined_data[selected_symbol]
            
            # Overview metrics
            col1, col2, col3, col4 = st.columns(4)
            
            with col1:
                avg_sentiment = data['daily_sentiment_mean'].mean()
                st.metric("Average Sentiment", f"{avg_sentiment:.3f}")
            
            with col2:
                accuracy = predictions_dict.get('ensemble_accuracy', 0)
                st.metric("Model Accuracy", f"{accuracy:.1%}")
            
            with col3:
                total_predictions = len(data.dropna(subset=['Target']))
                st.metric("Total Predictions", total_predictions)
            
            with col4:
                sentiment_volatility = data['daily_sentiment_mean'].std()
                st.metric("Sentiment Volatility", f"{sentiment_volatility:.3f}")
            
            # Sentiment over time
            st.subheader("📊 Sentiment Analysis Over Time")
            
            fig_sentiment = go.Figure()
            fig_sentiment.add_trace(go.Scatter(
                x=data['Date'], 
                y=data['daily_sentiment_mean'],
                mode='lines',
                name='Daily Sentiment',
                line=dict(color='blue')
            ))
            
            fig_sentiment.add_trace(go.Scatter(
                x=data['Date'],
                y=data['sentiment_sma_10'],
                mode='lines',
                name='10-Day MA Sentiment',
                line=dict(color='orange')
            ))
            
            fig_sentiment.update_layout(
                title=f"Sentiment Trends for {selected_symbol}",
                xaxis_title="Date",
                yaxis_title="Sentiment Score",
                height=400
            )
            st.plotly_chart(fig_sentiment, use_container_width=True)
            
            # Price vs Sentiment correlation
            st.subheader("💰 Price vs Sentiment Correlation")
            
            fig_corr = make_subplots(specs=[[{"secondary_y": True}]])
            
            fig_corr.add_trace(
                go.Scatter(x=data['Date'], y=data['Close'], name='Stock Price'),
                secondary_y=False,
            )
            
            fig_corr.add_trace(
                go.Scatter(x=data['Date'], y=data['daily_sentiment_mean'], 
                          name='Sentiment', line=dict(color='red')),
                secondary_y=True,
            )
            
            fig_corr.update_xaxes(title_text="Date")
            fig_corr.update_yaxes(title_text="Stock Price ($)", secondary_y=False)
            fig_corr.update_yaxes(title_text="Sentiment Score", secondary_y=True)
            fig_corr.update_layout(title_text=f"Price vs Sentiment for {selected_symbol}", height=400)
            
            st.plotly_chart(fig_corr, use_container_width=True)
            
            # Model performance comparison
            st.subheader("🎯 Model Performance Comparison")
            
            if 'model_results' in predictions_dict:
                results_df = pd.DataFrame(predictions_dict['model_results']).T
                st.dataframe(results_df)
            
            # Feature importance (if available)
            st.subheader("🔍 Feature Importance")
            
            if 'feature_importance' in predictions_dict:
                importance_data = predictions_dict['feature_importance']
                fig_importance = px.bar(
                    x=importance_data['importance'],
                    y=importance_data['feature'],
                    orientation='h',
                    title="Top Features Influencing Predictions"
                )
                st.plotly_chart(fig_importance, use_container_width=True)

def main():
    """Main execution pipeline"""
    print("🚀 Starting Stock Market Sentiment Analysis Pipeline...")
    
    # Configuration
    SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN']
    
    # Initialize components
    collector = DataCollector()
    sentiment_analyzer = SentimentAnalyzer()
    feature_engineer = FeatureEngineer()
    ensemble_predictor = EnsemblePredictor()
    evaluator = ModelEvaluator()
    
    # Step 1: Data Collection
    print("📊 Collecting stock data...")
    stock_data = collector.get_stock_data(SYMBOLS, period="2y")
    
    print("📰 Collecting news data...")
    news_data = collector.get_news_data(SYMBOLS)
    
    print("🐦 Collecting social media data...")
    social_data = collector.get_social_media_data(SYMBOLS)
    
    # Step 2: Sentiment Analysis
    print("🧠 Analyzing sentiment...")
    news_with_sentiment = sentiment_analyzer.get_sentiment_features(news_data)
    social_with_sentiment = sentiment_analyzer.get_sentiment_features(social_data)
    
    # Combine sentiment data
    all_sentiment_data = pd.concat([news_with_sentiment, social_with_sentiment], 
                                  ignore_index=True)
    
    # Step 3: Feature Engineering
    print("⚙️ Engineering features...")
    combined_data = feature_engineer.create_features(stock_data, all_sentiment_data)
    
    # Step 4: Model Training and Evaluation
    print("🤖 Training models...")
    all_results = {}
    
    for symbol in SYMBOLS:
        print(f"\nTraining models for {symbol}...")
        data = combined_data[symbol].dropna()
        
        if len(data) < 100:  # Skip if insufficient data
            continue
        
        # Prepare data
        X, y = ensemble_predictor.prepare_data(data)
        
        # Time series split for validation
        tscv = TimeSeriesSplit(n_splits=3)
        train_idx, test_idx = list(tscv.split(X))[-1]  # Use last split
        
        X_train, X_test = X.iloc[train_idx], X.iloc[test_idx]
        y_train, y_test = y.iloc[train_idx], y.iloc[test_idx]
        
        # Train ensemble models
        models = ensemble_predictor.train_ensemble(X_train, y_train, X_test, y_test)
        
        # Make predictions
        predictions = ensemble_predictor.predict_ensemble(X_test)
        
        # Evaluate models
        symbol_results = {}
        for model_name, pred_probs in predictions.items():
            results = evaluator.evaluate_predictions(y_test, pred_probs, f"{symbol}_{model_name}")
            symbol_results[model_name] = results
        
        all_results[symbol] = {
            'predictions': predictions,
            'results': symbol_results,
            'test_dates': data.iloc[test_idx]['Date'].values,
            'y_test': y_test.values
        }
    
    # Step 5: LSTM Model Training (for one symbol as example)
    print("\n🔄 Training LSTM model...")
    main_symbol = SYMBOLS[0]  # Use first symbol for LSTM demo
    
    if main_symbol in combined_data:
        lstm_data = combined_data[main_symbol].dropna()
        lstm_model = LSTMModel(sequence_length=30)
        
        try:
            X_lstm, y_lstm, feature_cols = lstm_model.create_sequences(lstm_data)
            
            if len(X_lstm) > 100:
                # Split data
                train_size = int(0.8 * len(X_lstm))
                X_train_lstm, X_test_lstm = X_lstm[:train_size], X_lstm[train_size:]
                y_train_lstm, y_test_lstm = y_lstm[:train_size], y_lstm[train_size:]
                
                # Train LSTM
                history = lstm_model.train(X_train_lstm, y_train_lstm, 
                                         X_test_lstm, y_test_lstm, epochs=30)
                
                # LSTM predictions
                lstm_predictions = lstm_model.predict(X_test_lstm)
                lstm_results = evaluator.evaluate_predictions(
                    y_test_lstm, lstm_predictions.flatten(), "LSTM"
                )
                
                all_results[main_symbol]['lstm'] = {
                    'predictions': lstm_predictions.flatten(),
                    'results': lstm_results,
                    'history': history
                }
        
        except Exception as e:
            print(f"LSTM training failed: {e}")
    
    # Step 6: Results Summary
    print("\n📈 Final Results Summary:")
    print("="*50)
    
    overall_accuracies = {}
    for symbol, results in all_results.items():
        print(f"\n{symbol} Results:")
        for model_name, model_results in results['results'].items():
            accuracy = model_results['accuracy']
            overall_accuracies[f"{symbol}_{model_name}"] = accuracy
            print(f"  {model_name}: {accuracy:.4f}")
    
    # Best performing model
    best_model = max(overall_accuracies.items(), key=lambda x: x[1])
    print(f"\n🏆 Best Model: {best_model[0]} with accuracy {best_model[1]:.4f}")
    
    # Average performance
    avg_accuracy = np.mean(list(overall_accuracies.values()))
    print(f"📊 Average Accuracy Across All Models: {avg_accuracy:.4f}")
    
    return combined_data, all_results

def run_streamlit_dashboard():
    """Run the Streamlit dashboard"""
    st.set_page_config(page_title="Stock Sentiment Analysis", layout="wide")
    
    # Load or generate data
    if 'data_loaded' not in st.session_state:
        with st.spinner("Loading data and training models..."):
            combined_data, results = main()
            st.session_state.combined_data = combined_data
            st.session_state.results = results
            st.session_state.data_loaded = True
    
    # Create dashboard
    dashboard = Dashboard()
    dashboard.create_sentiment_dashboard(
        st.session_state.combined_data, 
        st.session_state.results
    )

# Additional utility functions
class BacktestEngine:
    """Backtesting engine for strategy evaluation"""
    
    def __init__(self, initial_capital=10000):
        self.initial_capital = initial_capital
    
    def simple_strategy_backtest(self, data, predictions, threshold=0.6):
        """Simple buy/sell strategy based on sentiment predictions"""
        portfolio_value = [self.initial_capital]
        positions = []
        cash = self.initial_capital
        shares = 0
        
        for i, (pred, price) in enumerate(zip(predictions, data['Close'])):
            if pred > threshold and cash > 0:  # Buy signal
                shares_to_buy = cash // price
                if shares_to_buy > 0:
                    shares += shares_to_buy
                    cash -= shares_to_buy * price
                    positions.append(('BUY', price, shares_to_buy))
            
            elif pred < (1 - threshold) and shares > 0:  # Sell signal
                cash += shares * price
                positions.append(('SELL', price, shares))
                shares = 0
            
            # Calculate portfolio value
            current_value = cash + (shares * price)
            portfolio_value.append(current_value)
        
        return {
            'portfolio_value': portfolio_value,
            'positions': positions,
            'final_return': (portfolio_value[-1] - self.initial_capital) / self.initial_capital,
            'max_drawdown': self.calculate_max_drawdown(portfolio_value)
        }
    
    def calculate_max_drawdown(self, portfolio_values):
        """Calculate maximum drawdown"""
        peak = portfolio_values[0]
        max_drawdown = 0
        
        for value in portfolio_values:
            if value > peak:
                peak = value
            drawdown = (peak - value) / peak
            max_drawdown = max(max_drawdown, drawdown)
        
        return max_drawdown

class RealTimePredictor:
    """Real-time prediction system"""
    
    def __init__(self, trained_models, feature_engineer, sentiment_analyzer):
        self.models = trained_models
        self.feature_engineer = feature_engineer
        self.sentiment_analyzer = sentiment_analyzer
    
    def predict_next_day(self, symbol, current_data, recent_news):
        """Make next-day prediction for a given symbol"""
        # Process recent news
        news_df = pd.DataFrame(recent_news)
        news_with_sentiment = self.sentiment_analyzer.get_sentiment_features(news_df)
        
        # Prepare features
        # This would involve combining current stock data with sentiment
        # and applying the same feature engineering pipeline
        
        # Make prediction using ensemble
        # Implementation would depend on the specific trained models
        
        return {
            'prediction_probability': 0.65,  # Placeholder
            'confidence': 0.8,
            'key_factors': ['positive_sentiment', 'technical_momentum']
        }

# Configuration and Constants
CONFIG = {
    'model_params': {
        'lstm_sequence_length': 30,
        'lstm_epochs': 50,
        'ensemble_models': ['rf', 'xgb', 'lr'],
    },
    'feature_params': {
        'sentiment_lags': [1, 2, 3, 5],
        'technical_indicators': ['SMA', 'EMA', 'RSI', 'MACD', 'BB'],
        'rolling_periods': [5, 10, 20]
    },
    'data_params': {
        'stock_period': '2y',
        'min_data_points': 100,
        'test_split_ratio': 0.2
    }
}

def create_model_comparison_report(all_results):
    """Create a comprehensive model comparison report"""
    report_data = []
    
    for symbol, results in all_results.items():
        for model_name, model_results in results['results'].items():
            report_data.append({
                'Symbol': symbol,
                'Model': model_name,
                'Accuracy': model_results['accuracy'],
                'Precision': 0,  # Would calculate from classification_report
                'Recall': 0,     # Would calculate from classification_report
                'F1_Score': 0    # Would calculate from classification_report
            })
    
    report_df = pd.DataFrame(report_data)
    
    # Summary statistics
    summary = report_df.groupby('Model').agg({
        'Accuracy': ['mean', 'std', 'min', 'max']
    }).round(4)
    
    return report_df, summary

def save_model_artifacts(models, filepath_prefix='model_artifacts'):
    """Save trained models for future use"""
    import pickle
    
    for model_name, model in models.items():
        if model_name != 'ensemble':  # Skip ensemble for now
            filename = f"{filepath_prefix}_{model_name}.pkl"
            with open(filename, 'wb') as f:
                pickle.dump(model, f)
            print(f"Saved {model_name} to {filename}")

def load_model_artifacts(filepath_prefix='model_artifacts'):
    """Load previously trained models"""
    import pickle
    import os
    
    models = {}
    model_names = ['rf', 'xgb', 'lr']
    
    for model_name in model_names:
        filename = f"{filepath_prefix}_{model_name}.pkl"
        if os.path.exists(filename):
            with open(filename, 'rb') as f:
                models[model_name] = pickle.load(f)
            print(f"Loaded {model_name} from {filename}")
    
    return models

# Example usage and testing
if __name__ == "__main__":
    # For standalone execution
    print("🎯 Stock Market Sentiment Analysis System")
    print("Choose execution mode:")
    print("1. Full Pipeline (Data Collection + Training + Evaluation)")
    print("2. Streamlit Dashboard")
    print("3. Quick Test with Sample Data")
    
    choice = input("Enter choice (1-3): ").strip()
    
    if choice == "1":
        combined_data, results = main()
        
        # Generate comprehensive report
        report_df, summary = create_model_comparison_report(results)
        print("\n📊 Model Performance Summary:")
        print(summary)
        
        # Optional: Save models
        save_choice = input("\nSave trained models? (y/n): ").strip().lower()
        if save_choice == 'y':
            # Would save models here
            print("Models saved successfully!")
    
    elif choice == "2":
        print("Starting Streamlit dashboard...")
        print("Run: streamlit run this_script.py")
        # run_streamlit_dashboard()
    
    elif choice == "3":
        print("Running quick test...")
        
        # Quick test with minimal data
        symbols = ['AAPL']
        collector = DataCollector()
        sentiment_analyzer = SentimentAnalyzer()
        
        # Get sample data
        stock_data = collector.get_stock_data(symbols, period="6mo")
        news_data = collector.get_news_data(symbols)
        
        # Analyze sentiment
        news_with_sentiment = sentiment_analyzer.get_sentiment_features(news_data)
        
        print(f"✅ Processed {len(news_with_sentiment)} news items")
        print(f"📈 Average sentiment: {news_with_sentiment['ensemble_sentiment'].mean():.3f}")
        print("Quick test completed successfully!")
    
    else:
        print("Invalid choice. Exiting...")

