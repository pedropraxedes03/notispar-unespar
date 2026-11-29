package com.unespar.notisparoptions

import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.snackbar.Snackbar
import com.unespar.notisparoptions.data.NewsRepository
import com.unespar.notisparoptions.databinding.ActivityNewsBinding
import com.unespar.notisparoptions.model.NewsArticle
import com.unespar.notisparoptions.ui.NewsCardViewBinder

/**
 * Public campus news feed displaying announcements ordered from newest to oldest.
 */
class NewsActivity : AppCompatActivity() {

    private lateinit var binding: ActivityNewsBinding
    private val newsRepository: NewsRepository by lazy { NewsRepository() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityNewsBinding.inflate(layoutInflater)
        setContentView(binding.root)

        supportActionBar?.hide()
        loadNewsFeed()
    }

    private fun loadNewsFeed() {
        newsRepository.fetchAllNews { result ->
            if (isFinishing || isDestroyed) return@fetchAllNews

            result
                .onSuccess { articles ->
                    renderArticles(articles)
                }
                .onFailure { error ->
                    Snackbar.make(
                        binding.root,
                        "Erro ao carregar notícias: ${error.localizedMessage ?: "tente novamente"}",
                        Snackbar.LENGTH_LONG
                    ).show()
                }
        }
    }

    private fun renderArticles(articles: List<NewsArticle>) {
        binding.mainLinearLayout.removeAllViews()

        if (articles.isEmpty()) {
            val emptyStateView = TextView(this).apply {
                text = "Nenhuma notícia publicada no momento."
                textSize = 16f
                setTextColor(Color.DKGRAY)
                gravity = Gravity.CENTER
                setPadding(32, 64, 32, 64)
            }
            binding.mainLinearLayout.addView(emptyStateView)
            return
        }

        articles.forEach { article ->
            val cardView = NewsCardViewBinder.createReadOnlyCard(
                parent = binding.mainLinearLayout,
                article = article
            )
            binding.mainLinearLayout.addView(cardView)
        }
    }
}
