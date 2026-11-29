package com.unespar.notisparoptions.model

import java.text.Normalizer
import java.util.Locale
import kotlin.math.ceil

/**
 * Immutable domain model representing a campus news article or announcement in Notispar.
 */
data class NewsArticle(
    val id: String = "",
    val titulo: String = "",
    val noticia: String = "",
    val data: String = "",
    val autor: String = ""
) {

    /**
     * Estimates reading time in minutes based on average reading speed (default 200 WPM).
     * Returns 0 if both title and body are blank, or at least 1 minute for non-empty content.
     */
    fun estimatedReadingTimeMinutes(wordsPerMinute: Int = DEFAULT_WORDS_PER_MINUTE): Int {
        val safeWpm = wordsPerMinute.coerceAtLeast(1)
        val combinedText = "$titulo $noticia".trim()
        if (combinedText.isEmpty()) return 0

        val wordCount = combinedText
            .split(WHITESPACE_REGEX)
            .count { it.isNotBlank() }

        return if (wordCount == 0) 0 else ceil(wordCount.toDouble() / safeWpm).toInt().coerceAtLeast(1)
    }

    /**
     * Case-insensitive and accent-insensitive check across title, body, author, and publication date.
     * Blank queries match all articles.
     */
    fun matchesQuery(query: String): Boolean {
        val normalizedQuery = normalizeForSearch(query)
        if (normalizedQuery.isEmpty()) return true

        return normalizeForSearch(titulo).contains(normalizedQuery) ||
            normalizeForSearch(noticia).contains(normalizedQuery) ||
            normalizeForSearch(autor).contains(normalizedQuery) ||
            normalizeForSearch(data).contains(normalizedQuery)
    }

    /**
     * Converts this article into a sanitized Firestore document payload.
     */
    fun toFirestoreMap(): Map<String, Any> = mapOf(
        FIELD_TITULO to titulo.trim(),
        FIELD_NOTICIA to noticia.trim(),
        FIELD_DATA to data.trim(),
        FIELD_AUTOR to autor.trim()
    )

    companion object {
        const val DEFAULT_WORDS_PER_MINUTE = 200
        const val FIELD_TITULO = "titulo"
        const val FIELD_NOTICIA = "noticia"
        const val FIELD_DATA = "data"
        const val FIELD_AUTOR = "autor"

        private val WHITESPACE_REGEX = Regex("\\s+")
        private val DIACRITICS_REGEX = Regex("\\p{InCombiningDiacriticalMarks}+")

        internal fun normalizeForSearch(input: String): String {
            val trimmed = input.trim()
            if (trimmed.isEmpty()) return ""
            val decomposed = Normalizer.normalize(trimmed, Normalizer.Form.NFD)
            return DIACRITICS_REGEX.replace(decomposed, "").lowercase(Locale.ROOT)
        }
    }
}
