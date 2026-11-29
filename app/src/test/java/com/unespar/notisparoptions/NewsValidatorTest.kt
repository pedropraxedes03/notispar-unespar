package com.unespar.notisparoptions

import com.unespar.notisparoptions.domain.NewsValidator
import com.unespar.notisparoptions.model.NewsArticle
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class NewsValidatorTest {

    // =========================================================================
    // NewsArticle — estimatedReadingTimeMinutes & matchesQuery
    // =========================================================================

    @Test
    fun `estimatedReadingTimeMinutes returns 0 for blank article`() {
        val emptyArticle = NewsArticle(titulo = "   ", noticia = "")
        assertEquals(0, emptyArticle.estimatedReadingTimeMinutes())
    }

    @Test
    fun `estimatedReadingTimeMinutes returns 1 for short campus notice`() {
        val shortArticle = NewsArticle(
            titulo = "Semana Acadêmica de Ciência da Computação",
            noticia = "As inscrições começam nesta segunda-feira no auditório central da UNESPAR."
        )
        assertEquals(1, shortArticle.estimatedReadingTimeMinutes())
    }

    @Test
    fun `estimatedReadingTimeMinutes scales accurately for multi-minute articles`() {
        val words410 = List(405) { "palavra" }.joinToString(" ")
        val longArticle = NewsArticle(
            titulo = "Edital Oficial de Monitoria Acadêmica UNESPAR", // 6 words -> total 411 words
            noticia = words410
        )
        // ceil(411 / 200.0) = 3 minutes
        assertEquals(3, longArticle.estimatedReadingTimeMinutes(wordsPerMinute = 200))
    }

    @Test
    fun `matchesQuery matches case-insensitively and ignores Portuguese accents`() {
        val article = NewsArticle(
            id = "doc-1",
            titulo = "Inscrições Abertas: Iniciação Científica",
            noticia = "O colegiado de Ciência da Computação da UNESPAR Apucarana divulgou o cronograma.",
            data = "15/03/2024",
            autor = "Coordenação Acadêmica"
        )

        assertTrue(article.matchesQuery(""))
        assertTrue(article.matchesQuery("   "))
        assertTrue(article.matchesQuery("inscricoes"))
        assertTrue(article.matchesQuery("CIENCIA DA COMPUTACAO"))
        assertTrue(article.matchesQuery("coordenacao"))
        assertTrue(article.matchesQuery("15/03/2024"))
        assertFalse(article.matchesQuery("engenharia civil"))
    }

    @Test
    fun `toFirestoreMap trims surrounding whitespace on all fields`() {
        val article = NewsArticle(
            id = "ignored-id",
            titulo = "  Aviso de Biblioteca  ",
            noticia = "  Devolução de livros prorrogada até sexta-feira.  ",
            data = " 20/04/2024 ",
            autor = " Biblioteca Central "
        )

        val payload = article.toFirestoreMap()
        assertEquals(4, payload.size)
        assertEquals("Aviso de Biblioteca", payload[NewsArticle.FIELD_TITULO])
        assertEquals("Devolução de livros prorrogada até sexta-feira.", payload[NewsArticle.FIELD_NOTICIA])
        assertEquals("20/04/2024", payload[NewsArticle.FIELD_DATA])
        assertEquals("Biblioteca Central", payload[NewsArticle.FIELD_AUTOR])
    }

    // =========================================================================
    // NewsValidator — Registration & Login Validation
    // =========================================================================

    @Test
    fun `validateRegistration checks empty fields before comparing invite code`() {
        val emptyCodeResult = NewsValidator.validateRegistration(
            inviteCode = "",
            expectedInviteCode = "unesparadm",
            email = "admin@unespar.edu.br",
            password = "password123"
        )
        assertFalse(emptyCodeResult.isValid)
        assertEquals(NewsValidator.MSG_EMPTY_FIELDS, emptyCodeResult.errorMessageOrNull)

        val emptyEmailResult = NewsValidator.validateRegistration(
            inviteCode = "wrongcode",
            expectedInviteCode = "unesparadm",
            email = "   ",
            password = "password123"
        )
        assertFalse(emptyEmailResult.isValid)
        assertEquals(NewsValidator.MSG_EMPTY_FIELDS, emptyEmailResult.errorMessageOrNull)
    }

    @Test
    fun `validateRegistration rejects wrong invite code when all fields are filled`() {
        val result = NewsValidator.validateRegistration(
            inviteCode = "codigoerrado",
            expectedInviteCode = "unesparadm",
            email = "admin@unespar.edu.br",
            password = "password123"
        )
        assertFalse(result.isValid)
        assertEquals(NewsValidator.MSG_INVALID_INVITE_CODE, result.errorMessageOrNull)
    }

    @Test
    fun `validateRegistration rejects invalid email and weak password`() {
        val badEmail = NewsValidator.validateRegistration(
            inviteCode = "unesparadm",
            expectedInviteCode = "unesparadm",
            email = "email-invalido",
            password = "password123"
        )
        assertEquals(NewsValidator.MSG_INVALID_EMAIL, badEmail.errorMessageOrNull)

        val weakPass = NewsValidator.validateRegistration(
            inviteCode = "unesparadm",
            expectedInviteCode = "unesparadm",
            email = "admin@unespar.edu.br",
            password = "12345"
        )
        assertEquals(NewsValidator.MSG_WEAK_PASSWORD, weakPass.errorMessageOrNull)
    }

    @Test
    fun `validateRegistration succeeds with valid invite code, email, and password`() {
        val valid = NewsValidator.validateRegistration(
            inviteCode = "unesparadm",
            expectedInviteCode = "unesparadm",
            email = "coord.cc@unespar.edu.br",
            password = "strongPassword2024"
        )
        assertTrue(valid.isValid)
    }

    @Test
    fun `validateLogin validates blank inputs and email format`() {
        assertFalse(NewsValidator.validateLogin("", "123456").isValid)
        assertFalse(NewsValidator.validateLogin("admin@unespar.edu.br", "").isValid)
        assertEquals(
            NewsValidator.MSG_INVALID_EMAIL,
            NewsValidator.validateLogin("not-an-email", "123456").errorMessageOrNull
        )
        assertTrue(NewsValidator.validateLogin("admin@unespar.edu.br", "123456").isValid)
    }

    // =========================================================================
    // NewsValidator — Article Submission & Calendar Date Validation
    // =========================================================================

    @Test
    fun `validateArticle accepts valid Brazilian and ISO dates including leap years`() {
        val brDateResult = NewsValidator.validateArticle(
            titulo = "Calendário Acadêmico 2024",
            noticia = "Confira as datas de matrícula e início do semestre letivo na UNESPAR.",
            data = "29/02/2024",
            autor = "Secretaria Acadêmica"
        )
        assertTrue(brDateResult.isValid)

        val isoDateResult = NewsValidator.validateArticle(
            titulo = "Palestra de Engenharia de Software",
            noticia = "Encontro aberto sobre arquitetura Android moderna e testes automatizados.",
            data = "2024-05-18",
            autor = "Centro Acadêmico"
        )
        assertTrue(isoDateResult.isValid)
    }

    @Test
    fun `validateArticle rejects impossible calendar dates and incomplete fields`() {
        val nonLeapFeb29 = NewsValidator.validateArticle(
            titulo = "Aviso Importante",
            noticia = "Conteúdo completo da notícia para validação no teste.",
            data = "29/02/2023",
            autor = "Reitoria"
        )
        assertEquals(NewsValidator.MSG_INVALID_DATE, nonLeapFeb29.errorMessageOrNull)

        val april31 = NewsValidator.validateArticle(
            titulo = "Aviso Importante",
            noticia = "Conteúdo completo da notícia para validação no teste.",
            data = "31/04/2024",
            autor = "Reitoria"
        )
        assertEquals(NewsValidator.MSG_INVALID_DATE, april31.errorMessageOrNull)

        val shortTitle = NewsValidator.validateArticle(
            titulo = "Oi",
            noticia = "Conteúdo completo da notícia para validação no teste.",
            data = "10/05/2024",
            autor = "Reitoria"
        )
        assertEquals(NewsValidator.MSG_INVALID_TITLE, shortTitle.errorMessageOrNull)

        val shortBody = NewsValidator.validateArticle(
            titulo = "Título Válido",
            noticia = "Curto",
            data = "10/05/2024",
            autor = "Reitoria"
        )
        assertEquals(NewsValidator.MSG_INVALID_BODY, shortBody.errorMessageOrNull)
    }

    @Test
    fun `filterArticles returns matching subset preserving feed order`() {
        val articles = listOf(
            NewsArticle(id = "1", titulo = "Hackathon UNESPAR", noticia = "Maratona de programação", data = "12/06/2024", autor = "DACC"),
            NewsArticle(id = "2", titulo = " Cardápio RU", noticia = "Almoço universitário", data = "11/06/2024", autor = "PRAE"),
            NewsArticle(id = "3", titulo = "Bolsas de Programação Kotlin", noticia = "Projeto mobile Android", data = "10/06/2024", autor = "Coordenação")
        )

        val filtered = NewsValidator.filterArticles(articles, "programacao")
        assertEquals(listOf("1", "3"), filtered.map { it.id })
    }
}
