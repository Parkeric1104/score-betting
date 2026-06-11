# ⚽ 스코어 내기 (축구 스코어 예측)

실제 축구 경기의 **정확한 스코어를 맞히는** 내기 게임입니다.
관리자가 경기를 등록하면, 참가자들은 **경기 시작 시간 전까지** 스코어를 예측하고, 종료 후 자동으로 점수가 집계됩니다.

## 규칙

- **정확히만 1점**: 예측한 스코어가 실제 결과와 정확히 같으면 1점, 아니면 0점.
- **마감**: 각 경기의 **킥오프(시작) 시각**까지만 예측/수정 가능. 이후 자동 잠김.
- **참가자 수 제한 없음**: 닉네임만 입력하면 누구나 예측.
- **권한**: 경기 등록과 실제 결과 입력은 **관리자**만 가능 (관리자 코드 필요).
- **공정성**: 다른 사람의 예측은 마감(킥오프) 이후에만 공개됩니다.

## 국가 데이터

FIFA 국가 코드 기준 **218개 국가/지역**(3-letter 코드 + 국기 이모지)을 내장합니다.
영국 홈네이션(잉글랜드·스코틀랜드·웨일스·북아일랜드)을 포함하며, ISO 3166-1 alpha-2 → 국기 이모지로 자동 생성합니다.
데이터는 `src/data/countries.ts` (자동 생성). 갱신하려면:

```bash
npm run gen:countries
```

## 기술 스택

Vite + React + TypeScript + Firebase Realtime Database. 정적 호스팅(GitHub Pages)에서 동작합니다.
데이터는 Firebase의 `betting/` 경로에 저장됩니다 (마피아 게임 등 다른 앱과 같은 Firebase 프로젝트를 공유해도 충돌 없음).

## 설정 & 실행

1. `.env` 작성 (`.env.example` 참고). 마피아 게임과 **같은 Firebase 설정을 재사용**해도 됩니다.
2. 관리자 코드: `VITE_ADMIN_CODE` (기본값 `score2026`).

```bash
npm install
npm run dev   # http://localhost:5290
```

## GitHub Pages 배포

1. 저장소 푸시 후 **Settings > Pages > Source = GitHub Actions**.
2. 저장소 Secrets(Actions)에 `VITE_FIREBASE_*` 5개와 `VITE_ADMIN_CODE` 등록.
3. `main` 푸시 시 `.github/workflows/deploy.yml`이 자동 배포.

### Realtime Database 보안 규칙 (운영 시)

```json
{
  "rules": {
    "rooms": { "$roomId": { ".read": true, ".write": true } },
    "lobbies": { ".read": true, ".write": true },
    "betting": { ".read": true, ".write": true }
  }
}
```

> ⚠️ MVP용 공개 규칙입니다. 결과 조작을 막으려면 관리자 쓰기 제한 등 서버/인증 기반 규칙을 추가하세요.

## 사용법

1. 닉네임 입력 → "경기" 탭에서 예정 경기의 스코어 예측 (킥오프 전까지)
2. 관리자: 우상단 "관리자" → 코드 입력 → 경기 등록 / 종료 후 실제 결과 입력
3. "순위표" 탭에서 정답 수·점수 랭킹 확인
