package com.unespar.notisparoptions

import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.snackbar.Snackbar
import com.unespar.notisparoptions.data.NewsRepository
import com.unespar.notisparoptions.databinding.ActivityNewsBinding
import com.unespar.notisparoptions.model.NewsArticle
import com.unespar.notisparoptions.ui.NewsCardViewBinder

/**
 * Administrator moderation screen listing published news with a confirmation dialog
 * prior to permanent deletion from Cloud Firestore.
 */
class DeleteNewsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityNewsBinding
    private val newsRepository: NewsRepository by lazy { NewsRepository() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityNewsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        supportActionBar?.hide()
        loadModeratedNews()
    }

    private fun loadModeratedNews() {
        newsRepository.fetchAllNews { result ->
            if (isFinishing || isDestroyed) return@fetchAllNews

            result
                .onSuccess { articles ->
                    renderDeletableArticles(articles)
                }
                .onFailure { error ->
                    Snackbar.make(
                        binding.root,
                        "Erro ao recuperar notícias: ${error.localizedMessage ?: "tente novamente"}",
                        Snackbar.LENGTH_LONG
                    ).show()
                }
        }
    }

    private fun renderDeletableArticles(articles: List<NewsArticle>) {
        binding.mainLinearLayout.removeAllViews()

        if (articles.isEmpty()) {
            showEmptyModerationState()
            return
        }

        articles.forEach { article ->
            val cardView = NewsCardViewBinder.createDeletableCard(
                parent = binding.mainLinearLayout,
                article = article,
                onDeleteRequested = { view, targetArticle ->
                    confirmAndDeleteArticle(view, targetArticle)
                }
            )
            binding.mainLinearLayout.addView(cardView)
        }
    }

    private fun confirmAndDeleteArticle(cardView: View, article: NewsArticle) {
        AlertDialog.Builder(this)
            .setTitle("Confirmar exclusão")
            .setMessage("Deseja realmente excluir a notícia \"${article.titulo}\"? Esta ação não pode ser desfeita.")
            .setNegativeButton("Cancelar", null)
            .setPositiveButton("Excluir") { _, _ ->
                executeDelete(cardView, article)
            }
            .show()
    }

    private fun executeDelete(cardView: View, article: NewsArticle) {
        cardView.isEnabled = false

        newsRepository.deleteNews(article.id) { result ->
            if (isFinishing || isDestroyed) return@deleteNews

            result
                .onSuccess {
                    binding.mainLinearLayout.removeView(cardView)
                    if (binding.mainLinearLayout.childCount == 0) {
                        showEmptyModerationState()
                    }
                    Snackbar.make(
                        binding.root,
                        "Notícia excluída com sucesso!",
                        Snackbar.LENGTH_SHORT
                    ).show()
                }
                .onFailure { error ->
                    cardView.isEnabled = true
                    Toast.makeText(
                        this,
                        "Erro ao excluir notícia: ${error.localizedMessage ?: "falha na operação"}",
                        Toast.LENGTH_SHORT
                    ).show()
                }
        }
    }

    private fun showEmptyModerationState() {
        val emptyStateView = TextView(this).apply {
            text = "Nenhuma notícia disponível para exclusão."
            textSize = 16f
            setTextColor(Color.DKGRAY)
            gravity = Gravity.CENTER
            setPadding(32, 64, 32, 64)
        }
        binding.mainLinearLayout.addView(emptyStateView)
    }
}
