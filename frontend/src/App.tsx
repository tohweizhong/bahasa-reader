import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

interface Article {
  title: string;
  translated_title: string;
  url: string;
  published_date: string;
}

interface ArticleContent {
  original: string;
  translated: string;
}

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articleContent, setArticleContent] = useState<ArticleContent | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    axios.get(`http://localhost:8000/articles?source_id=detik`)
      .then(response => {
        setArticles(response.data.articles);
        setLoading(false);
      })
      .catch(error => {
        console.error(`There was an error fetching articles for Detik!`, error);
        setLoading(false);
      });
  }, []);

  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
    setArticleContent(null);
    setLoading(true);
    axios.get(`http://localhost:8000/article?article_url=${article.url}`)
      .then(response => {
        setArticleContent(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error(`There was an error fetching the article!`, error);
        setLoading(false);
      });
  };

  const handleBackToArticles = () => {
    setSelectedArticle(null);
    setArticleContent(null);
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">Bahasa Reader - Detik.com</h1>
      {!selectedArticle ? (
        <div>
          {loading ? (
            <div className="text-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="list-group">
              {articles.map(article => (
                <a href="#" key={article.url} className="list-group-item list-group-item-action" onClick={() => handleArticleClick(article)}>
                  <div className="d-flex w-100 justify-content-between">
                    <h5 className="mb-1">{article.title}</h5>
                    <small>{article.published_date}</small>
                  </div>
                  <p className="mb-1">{article.translated_title}</p>
                </a>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <button className="btn btn-primary mb-3" onClick={handleBackToArticles}>Back to Articles</button>
          <h2>{selectedArticle.title}</h2>
          <h4 className="text-muted">{selectedArticle.translated_title}</h4>
          <p><small className="text-muted">{selectedArticle.published_date}</small></p>
          <a href={selectedArticle.url} target="_blank" rel="noopener noreferrer">{selectedArticle.url}</a>
          {loading ? (
            <div className="text-center mt-3">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row mt-3">
              <div className="col-md-6">
                <h3>Original</h3>
                <p style={{ whiteSpace: 'pre-wrap' }}>{articleContent?.original}</p>
              </div>
              <div className="col-md-6">
                <h3>Translated</h3>
                <p style={{ whiteSpace: 'pre-wrap' }}>{articleContent?.translated}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
