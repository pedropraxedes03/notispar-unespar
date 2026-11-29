package com.unespar.notisparoptions

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.snackbar.Snackbar
import com.unespar.notisparoptions.data.AuthRepository
import com.unespar.notisparoptions.databinding.ActivityFormLoginBinding
import com.unespar.notisparoptions.domain.NewsValidator

/**
 * Administrator sign-in screen backed by [AuthRepository] and [NewsValidator].
 */
class FormLogin : AppCompatActivity() {

    private lateinit var binding: ActivityFormLoginBinding
    private val authRepository: AuthRepository by lazy { AuthRepository() }
    private val mainHandler = Handler(Looper.getMainLooper())
    private val navigateToAdminPanelRunnable = Runnable {
        if (!isFinishing && !isDestroyed) {
            navigateToPublishScreen()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityFormLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.textTelaCadastro.setOnClickListener {
            startActivity(Intent(this, FormCadastro::class.java))
        }

        binding.btEntrar.setOnClickListener { view ->
            val email = binding.editEmail.text.toString()
            val senha = binding.editSenha.text.toString()

            when (val validation = NewsValidator.validateLogin(email, senha)) {
                is NewsValidator.ValidationResult.Invalid -> {
                    showStyledSnackbar(view, validation.message)
                }
                NewsValidator.ValidationResult.Valid -> {
                    authenticateAdmin(view, email, senha)
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        if (authRepository.isUserAuthenticated) {
            navigateToPublishScreen()
        }
    }

    override fun onDestroy() {
        mainHandler.removeCallbacks(navigateToAdminPanelRunnable)
        super.onDestroy()
    }

    private fun authenticateAdmin(view: View, email: String, senha: String) {
        binding.btEntrar.isEnabled = false

        authRepository.signIn(email, senha) { result ->
            if (isFinishing || isDestroyed) return@signIn

            result
                .onSuccess {
                    binding.progressbar.visibility = View.VISIBLE
                    mainHandler.postDelayed(navigateToAdminPanelRunnable, LOGIN_REDIRECT_DELAY_MS)
                }
                .onFailure { throwable ->
                    binding.btEntrar.isEnabled = true
                    showStyledSnackbar(view, AuthRepository.mapSignInError(throwable))
                }
        }
    }

    private fun navigateToPublishScreen() {
        startActivity(Intent(this, EnviarNoticias::class.java))
        finish()
    }

    private fun showStyledSnackbar(anchor: View, message: String) {
        Snackbar.make(anchor, message, Snackbar.LENGTH_SHORT).apply {
            setBackgroundTint(Color.WHITE)
            setTextColor(Color.BLACK)
        }.show()
    }

    companion object {
        private const val LOGIN_REDIRECT_DELAY_MS = 1500L
    }
}
