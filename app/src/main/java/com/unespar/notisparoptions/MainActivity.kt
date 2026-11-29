package com.unespar.notisparoptions

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.unespar.notisparoptions.databinding.ActivityMainBinding

/**
 * Entry-point screen allowing students to browse public campus news ([NewsActivity])
 * or campus administrators to authenticate ([FormLogin]).
 */
class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btLerNoticias.setOnClickListener {
            startActivity(Intent(this, NewsActivity::class.java))
        }

        binding.btLoginADM.setOnClickListener {
            startActivity(Intent(this, FormLogin::class.java))
        }
    }
}
