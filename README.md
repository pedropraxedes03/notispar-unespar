<div align="center">

<img src="app/src/main/res/drawable/notispar_logo.png" alt="Notispar Logo" width="180" />

# Notispar — UNESPAR Campus News

**Aplicativo Android de Notícias e Comunicados Acadêmicos • Academic News & Campus Announcements Android App**

[![Live Preview](https://img.shields.io/badge/Live_Preview-Try_in_Browser-174E3B?logo=googlechrome&logoColor=white)](https://pedropraxedes03.github.io/notispar-unespar/)
[![Kotlin](https://img.shields.io/badge/Kotlin-1.9.22-7F52FF?logo=kotlin&logoColor=white)](https://kotlinlang.org/)
[![Android SDK](https://img.shields.io/badge/Android_SDK-24%E2%80%9334-3DDC84?logo=android&logoColor=white)](https://developer.android.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Architecture](https://img.shields.io/badge/Architecture-Layered_Repository_%2B_Domain-00599C)](#arquitetura--architecture)
[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/android-ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

### 🌐 [Interactive Live Preview & Cloud Firestore Explorer → `pedropraxedes03.github.io/notispar-unespar`](https://pedropraxedes03.github.io/notispar-unespar/)
*Teste todas as 6 Activities do app Android, publique notícias e inspecione as regras `firestore.rules` direto no navegador — sem precisar instalar o Android Studio! / Experience all 6 Android Activities, publish notices, and inspect `firestore.rules` live in your browser without installing Android Studio!*

[**🌐 Live Preview**](https://pedropraxedes03.github.io/notispar-unespar/) • [**🇧🇷 Português**](#-sobre-o-projeto-pt-br) • [**🇺🇸 English**](#-about-the-project-en) • [**🏗 Arquitetura / Architecture**](#-arquitetura--architecture) • [**🚀 Como Executar / Setup**](#-como-executar--getting-started)

</div>

---

## 🇧🇷 Sobre o Projeto (PT-BR)

O **Notispar** é um aplicativo Android nativo desenvolvido em **Kotlin** no contexto acadêmico da **UNESPAR (Universidade Estadual do Paraná — Campus Apucarana)** para centralizar avisos de colegiado, editais, eventos acadêmicos e comunicados oficiais do campus em tempo real.

O aplicativo separa claramente dois fluxos de uso:
- **Portal do Estudante (Acesso Público):** leitura imediata do mural de notícias ordenado cronologicamente sem exigir cadastro ou login dos alunos.
- **Painel Administrativo (Acesso Autenticado):** autenticação via **Firebase Authentication**, cadastro administrativo protegido por código institucional (`BuildConfig.ADMIN_INVITE_CODE`), publicação validada de notícias no **Cloud Firestore** e moderação com confirmação explícita antes da exclusão.

### Principais Destaques Técnicos
- **Arquitetura em Camadas Testável:** separação limpa entre `ui` (Activities + `ViewBinding`), `domain` (`NewsValidator` 100% Kotlin puro sem dependências do framework Android), `model` (`NewsArticle` imutável com estimativa de tempo de leitura e busca insensível a acentos) e `data` (`AuthRepository` e `NewsRepository` com `Result<T>`).
- **Segurança & Higiene de Credenciais:** nenhuma chave real versionada (`google-services.json` excluído no `.gitignore`), template documentado em `app/google-services.json.example`, código de convite injetado via `BuildConfig` e regras declarativas de segurança em [`firestore.rules`](firestore.rules).
- **Testes Unitários & CI:** suíte JUnit 4 em [`NewsValidatorTest.kt`](app/src/test/java/com/unespar/notisparoptions/NewsValidatorTest.kt) validada automaticamente no GitHub Actions (`testDebugUnitTest` + `assembleDebug`).

---

## 🇺🇸 About the Project (EN)

**Notispar** is a native **Kotlin** Android application originally built at **UNESPAR (State University of Paraná — Apucarana Campus)** to streamline academic announcements, department notices, and campus news delivery.

The app implements a dual-role mobile workflow:
- **Public Student Feed (`NewsActivity`):** frictionless, zero-login access to campus announcements ordered chronologically from Cloud Firestore.
- **Authenticated Admin Workflow (`FormLogin`, `FormCadastro`, `EnviarNoticias`, `DeleteNewsActivity`):** Firebase Authentication sign-in, invite-gated staff registration (`BuildConfig.ADMIN_INVITE_CODE`), validated article publishing, and confirmation-guarded content moderation (`AlertDialog` + `Snackbar` feedback).

### Engineering Highlights
- **Clean Layered Architecture:** strict separation across UI (`AppCompatActivity` + type-safe `ViewBinding` via `NewsCardViewBinder`), pure-JVM domain validation (`NewsValidator`), immutable domain models (`NewsArticle` with diacritic-insensitive search and reading-time calculation), and Firebase repositories (`AuthRepository`, `NewsRepository`) returning Kotlin `Result<T>`.
- **Zero-Secret Repository Hygiene:** `google-services.json` and `local.properties` are strictly git-ignored, paired with `app/google-services.json.example` for instant onboarding and [`firestore.rules`](firestore.rules) enforcing public reads and schema-validated authenticated writes.
- **Automated Verification:** fast JVM JUnit 4 test suite ([`NewsValidatorTest.kt`](app/src/test/java/com/unespar/notisparoptions/NewsValidatorTest.kt)) and GitHub Actions pipeline ([`android-ci.yml`](.github/workflows/android-ci.yml)) compiling the debug APK on every push.

---

## 🏗 Arquitetura / Architecture

```mermaid
flowchart TD
    subgraph UI["UI Layer (Activities + ViewBinding)"]
        MA["MainActivity"]
        NA["NewsActivity"]
        FL["FormLogin"]
        FC["FormCadastro"]
        EN["EnviarNoticias"]
        DN["DeleteNewsActivity"]
        VB["NewsCardViewBinder"]
    end

    subgraph Domain["Domain & Model Layer (Pure Kotlin / JVM)"]
        NV["NewsValidator"]
        NM["NewsArticle"]
    end

    subgraph Data["Data Layer (Repositories)"]
        AR["AuthRepository"]
        NR["NewsRepository"]
    end

    subgraph Firebase["Firebase Backend"]
        FA["Firebase Authentication"]
        CF["Cloud Firestore (noticias)"]
    end

    MA --> NA
    MA --> FL
    FL --> FC
    FL --> EN
    EN --> DN

    NA --> VB
    DN --> VB
    FL --> NV
    FC --> NV
    EN --> NV
    NV --> NM

    FL --> AR
    FC --> AR
    EN --> AR
    NA --> NR
    EN --> NR
    DN --> NR

    AR --> FA
    NR --> CF
```

### Estrutura de Diretórios / Project Structure

```text
notispar-unespar/
├── .github/workflows/android-ci.yml   # Pipeline CI (JDK 17, Unit Tests & Debug APK)
├── app/
│   ├── google-services.json.example   # Template seguro de configuração do Firebase
│   ├── build.gradle.kts               # ViewBinding, BuildConfig.ADMIN_INVITE_CODE, SDK 34
│   └── src/
│       ├── main/java/com/unespar/notisparoptions/
│       │   ├── data/                  # AuthRepository.kt, NewsRepository.kt
│       │   ├── domain/                # NewsValidator.kt (regras puras JVM)
│       │   ├── model/                 # NewsArticle.kt (data class imutável)
│       │   ├── ui/                    # NewsCardViewBinder.kt (ViewBinding seguro)
│       │   ├── MainActivity.kt        # Tela inicial (Estudante vs Admin)
│       │   ├── NewsActivity.kt        # Feed público de notícias acadêmicas
│       │   ├── FormLogin.kt           # Login de administradores
│       │   ├── FormCadastro.kt        # Cadastro restrito por código de convite
│       │   ├── EnviarNoticias.kt      # Publicação de notícias no campus
│       │   └── DeleteNewsActivity.kt  # Moderação e exclusão com confirmação
│       └── test/java/com/unespar/notisparoptions/
│           └── NewsValidatorTest.kt   # Testes unitários JUnit 4
├── web-preview/                       # Simulador Android interativo + Inspetor Cloud Firestore (Vite + React + TS)
├── firestore.rules                    # Regras de segurança do Cloud Firestore
└── LICENSE                            # Licença MIT
```

---

## 🚀 Como Executar / Getting Started

### Pré-requisitos / Prerequisites
- **JDK 17+** (Android Studio Iguana / Jellyfish ou superior)
- **Android SDK 34** (`minSdk = 24`, `targetSdk = 34`)
- Projeto configurado no [Firebase Console](https://console.firebase.google.com/) com **Authentication (Email/Password)** e **Cloud Firestore** ativados.

### Passo a Passo / Setup Steps

1. **Clone o repositório / Clone the repository:**
   ```bash
   git clone https://github.com/pedropraxedes03/notispar-unespar.git
   cd notispar-unespar
   ```

2. **Configure o Firebase / Configure Firebase:**
   Baixe o arquivo `google-services.json` do seu projeto Firebase (pacote `com.unespar.notisparoptions`) para `app/google-services.json` — ou copie o arquivo de exemplo para compilar localmente e rodar os testes:
   ```bash
   cp app/google-services.json.example app/google-services.json
   ```

3. **(Opcional) Personalize o código de convite administrativo / Configure Admin Invite Code:**
   Defina `ADMIN_INVITE_CODE` no seu `gradle.properties` local (padrão de desenvolvimento: `unesparadm`):
   ```properties
   ADMIN_INVITE_CODE=seu_codigo_institucional
   ```

4. **Aplique as regras do Firestore / Deploy Firestore Security Rules:**
   Publique o conteúdo de [`firestore.rules`](firestore.rules) na aba **Rules** do Cloud Firestore para garantir leitura pública na coleção `noticias` e escrita/exclusão restrita a administradores autenticados.

5. **Execute os testes unitários e gere o APK / Run unit tests & build APK:**
   ```bash
   ./gradlew testDebugUnitTest assembleDebug
   ```

---

## 👤 Autor / Author

**Pedro Praxedes**  
Desenvolvido na **UNESPAR — Universidade Estadual do Paraná (Campus Apucarana)**  
GitHub: [@pedropraxedes03](https://github.com/pedropraxedes03)

Distribuído sob a licença [MIT](LICENSE).
