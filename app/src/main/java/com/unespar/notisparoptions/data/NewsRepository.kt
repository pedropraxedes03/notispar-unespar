package com.unespar.notisparoptions.data

import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.unespar.notisparoptions.model.NewsArticle

/**
 * Repository encapsulating Cloud Firestore operations for the `noticias` collection.
 */
class NewsRepository(
    private val firestore: FirebaseFirestore = FirebaseFirestore.getInstance()
) {

    /**
     * Retrieves all campus news ordered by publication date descending.
     */
    fun fetchAllNews(onResult: (Result<List<NewsArticle>>) -> Unit) {
        firestore.collection(COLLECTION_NOTICIAS)
            .orderBy(NewsArticle.FIELD_DATA, Query.Direction.DESCENDING)
            .get()
            .addOnCompleteListener { task ->
                val snapshot = task.result
                if (task.isSuccessful && snapshot != null) {
                    val articles = snapshot.documents.map { it.toNewsArticle() }
                    onResult(Result.success(articles))
                } else {
                    val cause = task.exception
                        ?: IllegalStateException("Erro desconhecido ao recuperar notícias.")
                    onResult(Result.failure(cause))
                }
            }
    }

    /**
     * Publishes a new [NewsArticle] to Cloud Firestore and returns the generated document ID.
     */
    fun publishNews(article: NewsArticle, onResult: (Result<String>) -> Unit) {
        firestore.collection(COLLECTION_NOTICIAS)
            .add(article.toFirestoreMap())
            .addOnSuccessListener { documentRef ->
                onResult(Result.success(documentRef.id))
            }
            .addOnFailureListener { exception ->
                onResult(Result.failure(exception))
            }
    }

    /**
     * Deletes an existing news document by its Firestore document [articleId].
     */
    fun deleteNews(articleId: String, onResult: (Result<Unit>) -> Unit) {
        if (articleId.isBlank()) {
            onResult(Result.failure(IllegalArgumentException("ID da notícia inválido.")))
            return
        }
        firestore.collection(COLLECTION_NOTICIAS)
            .document(articleId)
            .delete()
            .addOnSuccessListener {
                onResult(Result.success(Unit))
            }
            .addOnFailureListener { exception ->
                onResult(Result.failure(exception))
            }
    }

    private fun DocumentSnapshot.toNewsArticle(): NewsArticle = NewsArticle(
        id = id,
        titulo = getString(NewsArticle.FIELD_TITULO).orEmpty(),
        noticia = getString(NewsArticle.FIELD_NOTICIA).orEmpty(),
        data = getString(NewsArticle.FIELD_DATA).orEmpty(),
        autor = getString(NewsArticle.FIELD_AUTOR).orEmpty()
    )

    companion object {
        const val COLLECTION_NOTICIAS = "noticias"
    }
}
