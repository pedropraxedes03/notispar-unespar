package com.unespar.notisparoptions.domain

import com.unespar.notisparoptions.model.NewsArticle

/**
 * Pure-Kotlin domain validation and filtering rules for Notispar.
 * Free of Android framework dependencies so all rules can be unit-tested directly on the JVM.
 */
object NewsValidator {

    const val MIN_TITLE_LENGTH = 3
    const val MAX_TITLE_LENGTH = 150
    const val MIN_BODY_LENGTH = 10
    const val MIN_AUTHOR_LENGTH = 2
    const val MIN_PASSWORD_LENGTH = 6

    const val MSG_EMPTY_FIELDS = "Preencha todos os campos"
    const val MSG_EMPTY_NEWS_FIELDS = "Preencha todos os campos!"
    const val MSG_INVALID_INVITE_CODE = "Código incorreto. Não é possível criar a conta."
    const val MSG_INVALID_EMAIL = "Digite um email válido!"
    const val MSG_WEAK_PASSWORD = "Digite uma senha com no mínimo 6 caracteres!"
    const val MSG_INVALID_TITLE = "O título deve ter entre 3 e 150 caracteres."
    const val MSG_INVALID_BODY = "O conteúdo da notícia deve ter pelo menos 10 caracteres."
    const val MSG_INVALID_DATE = "Informe uma data válida (DD/MM/AAAA ou AAAA-MM-DD)."
    const val MSG_INVALID_AUTHOR = "Informe o nome do autor (mínimo de 2 caracteres)."

    private val EMAIL_REGEX = Regex(
        "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    )
    private val BR_DATE_REGEX = Regex("^(\\d{2})/(\\d{2})/(\\d{4})$")
    private val ISO_DATE_REGEX = Regex("^(\\d{4})-(\\d{2})-(\\d{2})$")

    sealed class ValidationResult {
        data object Valid : ValidationResult()
        data class Invalid(val message: String) : ValidationResult()

        val isValid: Boolean
            get() = this is Valid

        val errorMessageOrNull: String?
            get() = (this as? Invalid)?.message
    }

    /**
     * Validates administrator sign-in credentials.
     */
    fun validateLogin(email: String, password: String): ValidationResult {
        if (email.isBlank() || password.isBlank()) {
            return ValidationResult.Invalid(MSG_EMPTY_FIELDS)
        }
        if (!isValidEmail(email)) {
            return ValidationResult.Invalid(MSG_INVALID_EMAIL)
        }
        return ValidationResult.Valid
    }

    /**
     * Validates administrator registration inputs.
     * Ensures blank fields are caught BEFORE comparing the invite code against the expected value.
     */
    fun validateRegistration(
        inviteCode: String,
        expectedInviteCode: String,
        email: String,
        password: String
    ): ValidationResult {
        if (inviteCode.isBlank() || email.isBlank() || password.isBlank()) {
            return ValidationResult.Invalid(MSG_EMPTY_FIELDS)
        }
        if (inviteCode.trim() != expectedInviteCode) {
            return ValidationResult.Invalid(MSG_INVALID_INVITE_CODE)
        }
        if (!isValidEmail(email)) {
            return ValidationResult.Invalid(MSG_INVALID_EMAIL)
        }
        if (!isValidPassword(password)) {
            return ValidationResult.Invalid(MSG_WEAK_PASSWORD)
        }
        return ValidationResult.Valid
    }

    /**
     * Validates a news submission before persisting it to Cloud Firestore.
     */
    fun validateArticle(
        titulo: String,
        noticia: String,
        data: String,
        autor: String
    ): ValidationResult {
        val cleanTitle = titulo.trim()
        val cleanBody = noticia.trim()
        val cleanDate = data.trim()
        val cleanAuthor = autor.trim()

        if (cleanTitle.isEmpty() || cleanBody.isEmpty() || cleanDate.isEmpty() || cleanAuthor.isEmpty()) {
            return ValidationResult.Invalid(MSG_EMPTY_NEWS_FIELDS)
        }
        if (cleanTitle.length !in MIN_TITLE_LENGTH..MAX_TITLE_LENGTH) {
            return ValidationResult.Invalid(MSG_INVALID_TITLE)
        }
        if (cleanBody.length < MIN_BODY_LENGTH) {
            return ValidationResult.Invalid(MSG_INVALID_BODY)
        }
        if (!isValidDate(cleanDate)) {
            return ValidationResult.Invalid(MSG_INVALID_DATE)
        }
        if (cleanAuthor.length < MIN_AUTHOR_LENGTH) {
            return ValidationResult.Invalid(MSG_INVALID_AUTHOR)
        }
        return ValidationResult.Valid
    }

    /**
     * Validates e-mail address syntax without relying on `android.util.Patterns`.
     */
    fun isValidEmail(email: String): Boolean =
        EMAIL_REGEX.matches(email.trim())

    /**
     * Validates minimum Firebase Auth password length.
     */
    fun isValidPassword(password: String): Boolean =
        password.length >= MIN_PASSWORD_LENGTH

    /**
     * Validates calendar dates formatted either as Brazilian `DD/MM/YYYY` or ISO `YYYY-MM-DD`.
     */
    fun isValidDate(date: String): Boolean {
        val trimmed = date.trim()
        BR_DATE_REGEX.matchEntire(trimmed)?.let { match ->
            val day = match.groupValues[1].toIntOrNull() ?: return false
            val month = match.groupValues[2].toIntOrNull() ?: return false
            val year = match.groupValues[3].toIntOrNull() ?: return false
            return isValidCalendarDate(day = day, month = month, year = year)
        }
        ISO_DATE_REGEX.matchEntire(trimmed)?.let { match ->
            val year = match.groupValues[1].toIntOrNull() ?: return false
            val month = match.groupValues[2].toIntOrNull() ?: return false
            val day = match.groupValues[3].toIntOrNull() ?: return false
            return isValidCalendarDate(day = day, month = month, year = year)
        }
        return false
    }

    /**
     * Filters news articles matching a user search query across title, body, author, and date.
     */
    fun filterArticles(articles: List<NewsArticle>, query: String): List<NewsArticle> {
        if (query.isBlank()) return articles
        return articles.filter { it.matchesQuery(query) }
    }

    private fun isValidCalendarDate(day: Int, month: Int, year: Int): Boolean {
        if (year !in 2000..2100) return false
        if (month !in 1..12) return false
        val maxDay = when (month) {
            1, 3, 5, 7, 8, 10, 12 -> 31
            4, 6, 9, 11 -> 30
            2 -> if (isLeapYear(year)) 29 else 28
            else -> return false
        }
        return day in 1..maxDay
    }

    private fun isLeapYear(year: Int): Boolean =
        (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0)
}
