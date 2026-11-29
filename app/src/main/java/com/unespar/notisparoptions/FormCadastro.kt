package com.unespar.notisparoptions

import android.graphics.Color
import android.os.Bundle
import android.view.View
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.snackbar.Snackbar
import com.unespar.notisparoptions.data.AuthRepository
import com.unespar.notisparoptions.databinding.ActivityFormCadastroBinding
import com.unespar.notisparoptions.domain.NewsValidator

/**
 * Administrator registration screen gated by `BuildConfig.ADMIN_INVITE_CODE`
 * (configurable via `gradle.properties`) and validated by [NewsValidator].
 */
class FormCadastro : AppCompatActivity() {

    private lateinit var binding: ActivityFormCadastroBinding
    private val authRepository: AuthRepository by lazy { AuthRepository() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityFormCadastroBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btCadastrar.setOnClickListener { view ->
            val codigo = binding.editCodigo.text.toString()
            val email = binding.editEmail.text.toString()
            val senha = binding.editSenha.text.toString()

            val validation = NewsValidator.validateRegistration(
                inviteCode = codigo,
                expectedInviteCode = BuildConfig.ADMIN_INVITE_CODE,
                email = email,
                password = senha
            )

            when (validation) {
                is NewsValidator.ValidationResult.Invalid -> {
                    showStyledSnackbar(view, validation.message)
                }
                NewsValidator.ValidationResult.Valid -> {
                    submitAdminRegistration(view, email, senha)
                }
            }
        }
    }

    private fun submitAdminRegistration(view: View, email: String, senha: String) {
        binding.btCadastrar.isEnabled = false

        authRepository.registerAdmin(email, senha) { result ->
            if (isFinishing || isDestroyed) return@registerAdmin
            binding.btCadastrar.isEnabled = true

            result
                .onSuccess {
                    showStyledSnackbar(view, MSG_REGISTRATION_SUCCESS)
                    clearInputs()
                }
                .onFailure { throwable ->
                    showStyledSnackbar(view, AuthRepository.mapRegistrationError(throwable))
                }
        }
    }

    private fun clearInputs() {
        binding.editCodigo.text?.clear()
        binding.editEmail.text?.clear()
        binding.editSenha.text?.clear()
    }

    private fun showStyledSnackbar(anchor: View, message: String) {
        Snackbar.make(anchor, message, Snackbar.LENGTH_SHORT).apply {
            setBackgroundTint(Color.WHITE)
            setTextColor(Color.BLACK)
        }.show()
    }

    companion object {
        private const val MSG_REGISTRATION_SUCCESS = "Cadastro Realizado com Sucesso"
    }
}
