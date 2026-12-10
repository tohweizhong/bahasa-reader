from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
from bs4 import BeautifulSoup
from . import config

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

def translate_text(text: str, target_language: str = 'en'):
    url = f"https://translation.googleapis.com/language/translate/v2?key={config.GOOGLE_API_KEY}"
    data = {
        'q': text,
        'target': target_language
    }
    try:
        response = requests.post(url, json=data)
        response.raise_for_status()  # Raise an exception for bad status codes
        result = response.json()
        if 'data' in result and 'translations' in result['data'] and result['data']['translations']:
            return result['data']['translations'][0]['translatedText']
        else:
            print("Translation failed:", result)
            return text  # Return original text if translation fails
    except (requests.exceptions.RequestException, KeyError, IndexError) as e:
        print(f"An error occurred during translation: {e}")
        return text # Return original text if translation fails

@app.get("/")
def read_root():
    return {"Hello": "World"}

@app.get("/sources")
def get_sources():
    return {
        "sources": [
            {"id": "detik", "name": "Detik", "url": "https://news.detik.com/berita"},
        ]
    }

@app.get("/articles")
def get_articles(source_id: str):
    articles = []
    if source_id == "detik":
        url = "https://news.detik.com/berita"
        response = requests.get(url)
        soup = BeautifulSoup(response.content, "lxml")
        for i, article in enumerate(soup.find_all('article', {'class': 'list-content__item'})[:10]):
            title_tag = article.find('h3', {'class': 'media__title'})
            # date_tag = article.find('span', {'class': 'media__date'})
            published_date = f"Date {i+1}" # Placeholder
            # if date_tag:
            #     published_date = date_tag.text.strip()
            
            if title_tag:
                title_text = title_tag.text.strip()
                translated_title = translate_text(title_text)
                link_tag = article.find('a')
                if link_tag:
                    articles.append({
                        "title": title_text, 
                        "translated_title": translated_title, 
                        "url": link_tag['href'], 
                        "published_date": published_date
                    })
    return {"articles": articles}

@app.get("/article")
def get_article(article_url: str):
    response = requests.get(article_url)
    soup = BeautifulSoup(response.content, "lxml")
    original_content = ""
    
    if "detik.com" in article_url:
        content_div = soup.find('div', {'class': 'detail__body-text'})
        if content_div:
            paragraphs = content_div.find_all('p')
            original_content = '\n\n'.join([p.text for p in paragraphs])
            
    if original_content:
        translated = translate_text(original_content)
        return {"original": original_content, "translated": translated}
        
    return {"original": "", "translated": ""}
