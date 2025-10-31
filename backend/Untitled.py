from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import ast

app = FastAPI(title="Movie Recommender API")

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

movies = pd.read_csv('TMDB  IMDB Movies Dataset.csv')

movies = movies[['id','title','genres','cast','directors']]

for col in ['genres','cast','directors']:
    movies[col] = movies[col].fillna("").apply(lambda x: x.replace(" ", "") if isinstance(x, str) else x)
    movies[col] = movies[col].apply(lambda x: f"[{x.strip('[]')}]" if isinstance(x, str) else x)

def to_list(x):
    if isinstance(x, list):
        return [str(i) for i in x]
    elif isinstance(x, str):
        try:
            lst = ast.literal_eval(x)
            if isinstance(lst, list):
                return [str(i) for i in lst]
            else:
                return [str(lst)]
        except:
            return [x]
    else:
        return []

movies['tags'] = movies.apply(
    lambda row: to_list(row['genres']) + to_list(row['cast']) + to_list(row['directors']),
    axis=1
)

new_df = movies[['id','title','tags']].copy()
new_df['tags'] = new_df['tags'].apply(lambda x: " ".join([str(i).lower() for i in x]) if isinstance(x, list) else "")

tfidf = TfidfVectorizer(max_features=5000, stop_words='english')
vectors = tfidf.fit_transform(new_df['tags'])

def recommend_movies(movie: str):
    movie = movie.strip().lower()
    titles = new_df['title'].str.lower()

    if movie not in titles.values:
        return {"error": f"No recommendations found for this movie."}

    movie_index = titles[titles == movie].index[0]
    similarities = cosine_similarity(vectors[movie_index], vectors).flatten()
    top_indices = similarities.argsort()[-6:-1][::-1]

    recommended = [new_df.iloc[i]['title'] for i in top_indices]
    return {"movie": new_df.iloc[movie_index]['title'], "recommended": recommended}

@app.get("/")
def home():
    return {"message": "Movie Recommender API is running!"}

@app.get("/recommend/")
def recommend(movie: str):
    return recommend_movies(movie)
