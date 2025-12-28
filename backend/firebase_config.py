# firebase_config.py
from google.cloud import firestore

def get_firestore_client():
    db = firestore.Client()
    return db
