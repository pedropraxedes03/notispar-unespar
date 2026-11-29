package com.unespar.notisparoptions.ui

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import com.unespar.notisparoptions.databinding.ActivityDeleteNewsBinding
import com.unespar.notisparoptions.databinding.LayoutNoticiaBinding
import com.unespar.notisparoptions.model.NewsArticle

/**
 * Type-safe ViewBinding helper for inflating and binding news article cards
 * without raw `findViewById` lookups or null-parent layout parameter loss.
 */
object NewsCardViewBinder {

    /**
     * Inflates `layout_noticia.xml` attached to [parent] layout parameters (without auto-adding)
     * and binds the [article] content.
     */
    fun createReadOnlyCard(parent: ViewGroup, article: NewsArticle): View {
        val cardBinding = LayoutNoticiaBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        cardBinding.txtTituloNoticia.text = article.titulo
        cardBinding.txtNoticia.text = article.noticia
        cardBinding.txtAutorNoticia.text = article.autor
        cardBinding.txtDataNoticia.text = article.data
        return cardBinding.root
    }

    /**
     * Inflates `activity_delete_news.xml` attached to [parent] layout parameters,
     * binds the [article] metadata, and wires the delete action callback.
     */
    fun createDeletableCard(
        parent: ViewGroup,
        article: NewsArticle,
        onDeleteRequested: (cardView: View, article: NewsArticle) -> Unit
    ): View {
        val cardBinding = ActivityDeleteNewsBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        cardBinding.txtTituloNoticia.text = article.titulo
        cardBinding.txtNoticia.text = article.noticia
        cardBinding.txtAutorNoticia.text = article.autor
        cardBinding.txtDataNoticia.text = article.data
        cardBinding.btnExcluirNoticia.setOnClickListener {
            onDeleteRequested(cardBinding.root, article)
        }
        return cardBinding.root
    }
}
