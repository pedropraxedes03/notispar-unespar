package com.unespar.notisparoptions

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.unespar.notisparoptions.data.AuthRepository
import com.unespar.notisparoptions.data.NewsRepository
import com.unespar.notisparoptions.databinding.ActivityEnviarNoticiasBinding
import com.unespar.notisparoptions.domain.NewsValidator
import com.unespar.notisparoptions.model.NewsArticle

/**
 * Authenticated administrator dashboard for authoring and publishing campus news
 * or navigating to news moderation ([DeleteNewsActivity]).
 */
class EnviarNoticias : AppCompatActivity() {

    private lateinit var binding: ActivityEnviarNoticiasBinding
    private val authRepository: AuthRepository by lazy { AuthRepository() }
    private val newsRepository: NewsRepository by lazy { NewsRepository() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityEnviarNoticiasBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btDeslogar.setOnClickListener {
            authRepository.signOut()
            startActivity(Intent(this, FormLogin::class.java))
            finish()
        }

        binding.btApagarNoticia.setOnClickListener {
            startActivity(Intent(this, DeleteNewsActivity::class.java))
        }

        binding.btPublicarNoticia.setOnClickListener {
            val titulo = binding.editTituloNoticia.text.toString()
            val noticia = binding.editNoticia.text.toString()
            val data = binding.editDataNoticia.text.toString()
            val autor = binding.editAutorNoticia.text.toString()

            val validation = NewsValidator.validateArticle(
                titulo = titulo,
                noticia = noticia,
                data = data,
                autor = autor
            )

            when (validation) {
                is NewsValidator.ValidationResult.Invalid -> {
                    Toast.makeText(this, validation.message, Toast.LENGTH_SHORT).show()
                }
                NewsValidator.ValidationResult.Valid -> {
                    publishArticle(
                        NewsArticle(
                            titulo = titulo.trim(),
                            noticia = noticia.trim(),
                            data = data.trim(),
                            autor = autor.trim()
                        )
                    )
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        if (!authRepository.isUserAuthenticated) {
            startActivity(Intent(this, FormLogin::class.java))
            finish()
        }
    }

    private fun publishArticle(article: NewsArticle) {
        binding.btPublicarNoticia.isEnabled = false

        newsRepository.publishNews(article) { result ->
            if (isFinishing || isDestroyed) return@publishNews
            binding.btPublicarNoticia.isEnabled = true

            result
                .onSuccess {
                    Toast.makeText(this, "Notícia publicada com sucesso!", Toast.LENGTH_SHORT).show()
                    clearForm()
                }
                .onFailure { exception ->
                    Toast.makeText(
                        this,
                        "Falha ao publicar notícia: ${exception.localizedMessage ?: "erro desconhecido"}",
                        Toast.LENGTH_SHORT
                    ).show()
                }
        }
    }

    private fun clearForm() {
        binding.editTituloNoticia.text?.clear()
        binding.editNoticia.text?.clear()
        binding.editDataNoticia.text?.clear()
        binding.editAutorNoticia.text?.clear()
    }
}
