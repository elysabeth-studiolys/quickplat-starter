# TP palier P5 : inscription, connexion et jetons

Jour 4 matin · 95 min · binôme

## Objectif

Un utilisateur peut s'inscrire, se connecter, rafraîchir sa session et se déconnecter. Les routes protégées refusent les appels sans jeton valide.

## Étapes

1. Ajouter le modèle `RefreshToken` : `tokenHash` (unique), `userId`, `expiresAt`, `revokedAt` optionnel, `createdAt`. Migration `refresh_tokens`.
2. Créer `src/lib/password.ts` :
   ```ts
   import bcrypt from 'bcryptjs'
   export const hashPassword = (password: string): Promise<string> => bcrypt.hash(password, 12)
   export const verifyPassword = (password: string, hash: string): Promise<boolean> => bcrypt.compare(password, hash)
   ```
3. Créer `src/lib/jwt.ts` avec jose :
   ```ts
   import { SignJWT, jwtVerify } from 'jose'

   const secret = new TextEncoder().encode(env.JWT_SECRET)

   export function signAccessToken(user: { id: string; role: Role }): Promise<string> {
     return new SignJWT({ role: user.role })
       .setProtectedHeader({ alg: 'HS256' })
       .setSubject(user.id)
       .setIssuer('quickplat-api')
       .setIssuedAt()
       .setExpirationTime('15m')
       .sign(secret)
   }

   export async function verifyAccessToken(token: string) {
     const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'], issuer: 'quickplat-api' })
     return payload
   }
   ```
4. `POST /auth/register` :
   - schéma Zod : `email` valide, `password` de 12 caractères minimum, `role` limité à `CLIENT` ou `RESTAURATEUR`
   - email déjà pris : 409
   - réponse 201 avec `id`, `email`, `role` (jamais le hash)
5. `POST /auth/login` :
   - mauvais email ou mauvais mot de passe : même réponse 401 `Identifiants invalides`
   - succès : `{ accessToken, refreshToken }`
   - le refresh token est une chaîne aléatoire (`randomBytes(48).toString('base64url')`), on stocke son hash SHA-256 en base
6. Middleware `requireAuth` :
   - lit `Authorization: Bearer <jeton>`
   - jeton absent ou invalide : 401 `UNAUTHORIZED` ; jeton expiré : 401 `TOKEN_EXPIRED`
   - place l'utilisateur dans `res.locals.user` (type `AuthUser = { id: string; role: Role }`)
7. `GET /me` protégé par `requireAuth` : renvoie le profil sans le hash.
8. `POST /auth/refresh` avec rotation :
   - refresh inconnu ou expiré : 401
   - refresh déjà révoqué (réutilisé) : on révoque toutes les sessions de l'utilisateur, 401
   - sinon : on révoque l'ancien, on renvoie une nouvelle paire
9. `POST /auth/logout` : révoque le refresh reçu, répond 204.
10. Brancher le limiteur du P4 sur `/auth/register`, `/auth/login`, `/auth/refresh`.
11. Dans Postman : un script de test sur `login` qui enregistre `{{token}}` et `{{refreshToken}}`.
12. Commit `P5 : authentification JWT`.

## Critères de réussite

- [ ] `/me` sans jeton : 401
- [ ] Jeton modifié sur jwt.io (rôle changé en `ADMIN`) : 401
- [ ] Un refresh réutilisé : 401 et toutes les sessions révoquées
- [ ] Inscription avec `role: "ADMIN"` : 400
- [ ] Aucun mot de passe ni refresh token en clair en base
- [ ] Le même message pour un email inconnu et un mauvais mot de passe

## Pièges fréquents

- `JWT_SECRET` trop court : l'API ne démarre pas (c'est voulu depuis le P4).
- Oublier `algorithms: ['HS256']` à la vérification.
- Mettre l'email ou des données personnelles dans le payload : il est lisible par tous.
- Comparer les mots de passe avec `===` au lieu de `bcrypt.compare`.

## Postman : script de test sur la requête login

```js
const body = pm.response.json()
pm.collectionVariables.set('token', body.accessToken)
pm.collectionVariables.set('refreshToken', body.refreshToken)
```
