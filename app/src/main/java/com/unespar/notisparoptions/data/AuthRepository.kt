package com.unespar.notisparoptions.data

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.FirebaseAuthInvalidUserException
import com.google.firebase.auth.FirebaseAuthUserCollisionException
import com.google.firebase.auth.FirebaseAuthWeakPasswordException

/**
 * Repository encapsulating Firebase Authentication operations for Notispar administrators.
 */
class AuthRepository(
    private val firebaseAuth: FirebaseAuth = FirebaseAuth.getInstance()
) {

    val isUserAuthenticated: Boolean
        get() = firebaseAuth.currentUser != null

    val currentUserEmail: String?
        get() = firebaseAuth.currentUser?.email

    /**
     * Signs in an administrator with e-mail and password.
     */
    fun signIn(email: String, password: String, onResult: (Result<Unit>) -> Unit) {
        firebaseAuth.signInWithEmailAndPassword(email.trim(), password)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    onResult(Result.success(Unit))
                } else {
                    val cause = task.exception
                        ?: IllegalStateException("Erro ao autenticar administrador.")
                    onResult(Result.failure(cause))
                }
            }
    }

    /**
     * Registers a new administrator account in Firebase Auth.
     */
    fun registerAdmin(email: String, password: String, onResult: (Result<Unit>) -> Unit) {
        firebaseAuth.createUserWithEmailAndPassword(email.trim(), password)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    onResult(Result.success(Unit))
                } else {
                    val cause = task.exception
                        ?: IllegalStateException("Erro ao cadastrar administrador.")
                    onResult(Result.failure(cause))
                }
            }
    }

    /**
     * Ends the current administrator session.
     */
    fun signOut() {
        firebaseAuth.signOut()
    }

    companion object {
        /**
         * Maps Firebase Authentication exceptions to localized Portuguese UI messages.
         */
        fun mapSignInError(throwable: Throwable?): String = when (throwable) {
            is FirebaseAuthInvalidUserException -> "Conta de administrador não encontrada."
            is FirebaseAuthInvalidCredentialsException -> "E-mail ou senha incorretos."
            else -> "Erro ao logar usuário"
        }

        /**
         * Maps Firebase Registration exceptions to localized Portuguese UI messages.
         */
        fun mapRegistrationError(throwable: Throwable?): String = when (throwable) {
            is FirebaseAuthWeakPasswordException -> "Digite uma senha com no mínimo 6 caracteres!"
            is FirebaseAuthUserCollisionException -> "Email já cadastrado!"
            is FirebaseAuthInvalidCredentialsException -> "Digite um email válido!"
            else -> "Erro ao cadastrar usuário"
        }
    }
}
