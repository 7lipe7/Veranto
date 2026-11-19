# VerdeForma — Mobile

O VerdeForma foi portado para mobile usando **Capacitor**, transformando a PWA existente em apps nativos para **Android** e **iOS**.

---

## Estrutura

```
verdeforma/apps/web/
├── capacitor.config.ts      # Configuração do Capacitor
├── android/                 # Projeto nativo Android (Android Studio)
├── ios/                     # Projeto nativo iOS (Xcode)
├── src/
│   └── features/project/
│       ├── NewProject.tsx   # Criação de projeto com câmera
│       └── CameraCapture.tsx # Componente de câmera nativa
└── dist/                    # Build da web (sincronizado com o native)
```

---

## Scripts disponíveis

Todos executados em `verdeforma/apps/web/`:

| Script | Descrição |
|--------|-----------|
| `npm run mobile:build` | Build da web + sincroniza com Android e iOS |
| `npm run mobile:android:open` | Abre o projeto Android no Android Studio |
| `npm run mobile:ios:open` | Abre o projeto iOS no Xcode |
| `npm run mobile:android:run` | Build + instala e executa no dispositivo/emulador Android |
| `npm run mobile:ios:run` | Build + instala e executa no simulador/dispositivo iOS |

---

## Primeiros passos

### 1. Instalar dependências (apenas uma vez)
```bash
cd verdeforma/apps/web
npm install
```

### 2. Build e sincronizar com as plataformas nativas
```bash
npm run mobile:build
```

### 3. Android — Abrir no Android Studio e gerar APK
```bash
npm run mobile:android:open
```
No Android Studio: **Build → Build Bundle(s) / APK(s) → Build APK(s)**

### 4. iOS — Abrir no Xcode e gerar IPA
```bash
npm run mobile:ios:open
```
No Xcode: **Product → Archive**

---

## Recursos mobile incluídos

| Recurso | Implementação |
|---------|---------------|
| **Câmera nativa** | Plugin `@capacitor/camera` — tira foto direto pelo app |
| **Galeria de fotos** | Seleção de imagem da galeria do dispositivo |
| **Splash screen** | `@capacitor/splash-screen` com tema verde |
| **Status bar** | `@capacitor/status-bar` com cor personalizada |
| **PWA offline** | Service Worker + IndexedDB para funcionar sem internet |
| **Sync na nuvem** | Sincroniza projetos com Supabase quando volta online |

---

## Permissões Android (AndroidManifest.xml)

Adicionadas automaticamente:
- `CAMERA` — acessar a câmera
- `READ_EXTERNAL_STORAGE` — ler fotos da galeria
- `WRITE_EXTERNAL_STORAGE` — salvar fotos capturadas

---

## Como publicar

### Google Play Store (Android)
1. `npm run mobile:android:open`
2. No Android Studio: gerar **Signed Bundle / APK**
3. Fazer upload no [Google Play Console](https://play.google.com/console)

### Apple App Store (iOS)
1. `npm run mobile:ios:open`
2. No Xcode: configurar **Signing & Capabilities** com sua Apple ID
3. **Product → Archive** → upload no [App Store Connect](https://appstoreconnect.apple.com)

---

## PWA (alternativa sem loja)

Se não quiser publicar nas lojas, os usuários podem instalar diretamente pelo navegador:

1. Hospede o build em qualquer servidor HTTPS (Netlify, Vercel, Firebase, etc.)
2. O usuário acessa pelo Chrome/Safari no mobile
3. Toque em **"Adicionar à tela inicial"**

O manifest PWA já está configurado em `vite.config.ts` com ícones e tema verde.

---

## Solução de problemas

**Build falha no TypeScript?**
```bash
npm run build
```
Verifique se não há erros de tipo antes de sincronizar com o Capacitor.

**Câmera não funciona no iOS?**
Certifique-se de adicionar as chaves `NSCameraUsageDescription` e `NSPhotoLibraryUsageDescription` no `Info.plist` do projeto iOS (aberto no Xcode).

**App não sincroniza projetos?**
Verifique se as variáveis de ambiente do Supabase estão configuradas (`VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`) no arquivo `.env`.
