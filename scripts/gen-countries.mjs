// FIFA 국가 코드 + ISO2 + 국가명 → src/data/countries.ts 생성
// 출처: Wikipedia "Comparison of alphabetic country codes" (FIFA 코드 보유 행)
// 보정: Guinea-Bissau ISO2 GB→GW, 영국 홈네이션(ENG/SCO/WAL/NIR) 추가
import { writeFileSync } from "node:fs";

const RAW = `
AFG,AF,Afghanistan
ALB,AL,Albania
ALG,DZ,Algeria
ASA,AS,American Samoa
AND,AD,Andorra
ANG,AO,Angola
AIA,AI,Anguilla
ATG,AG,Antigua and Barbuda
ARG,AR,Argentina
ARM,AM,Armenia
ARU,AW,Aruba
AUS,AU,Australia
AUT,AT,Austria
AZE,AZ,Azerbaijan
BAH,BS,Bahamas
BHR,BH,Bahrain
BAN,BD,Bangladesh
BRB,BB,Barbados
BLR,BY,Belarus
BEL,BE,Belgium
BLZ,BZ,Belize
BEN,BJ,Benin
BER,BM,Bermuda
BHU,BT,Bhutan
BOL,BO,Bolivia
BIH,BA,Bosnia and Herzegovina
BOT,BW,Botswana
BRA,BR,Brazil
VGB,VG,British Virgin Islands
BRU,BN,Brunei
BUL,BG,Bulgaria
BFA,BF,Burkina Faso
BDI,BI,Burundi
CAM,KH,Cambodia
CMR,CM,Cameroon
CAN,CA,Canada
CPV,CV,Cape Verde
CAY,KY,Cayman Islands
CTA,CF,Central African Republic
CHA,TD,Chad
CHI,CL,Chile
CHN,CN,China
COL,CO,Colombia
COM,KM,Comoros
COD,CD,DR Congo
CGO,CG,Congo
COK,CK,Cook Islands
CRC,CR,Costa Rica
CIV,CI,Côte d'Ivoire
CRO,HR,Croatia
CUB,CU,Cuba
CUW,CW,Curaçao
CYP,CY,Cyprus
CZE,CZ,Czechia
DEN,DK,Denmark
DJI,DJ,Djibouti
DMA,DM,Dominica
DOM,DO,Dominican Republic
ECU,EC,Ecuador
EGY,EG,Egypt
SLV,SV,El Salvador
EQG,GQ,Equatorial Guinea
ERI,ER,Eritrea
EST,EE,Estonia
SWZ,SZ,Eswatini
ETH,ET,Ethiopia
FRO,FO,Faroe Islands
FIJ,FJ,Fiji
FIN,FI,Finland
FRA,FR,France
PYF,PF,French Polynesia
GAB,GA,Gabon
GAM,GM,Gambia
GEO,GE,Georgia
GER,DE,Germany
GHA,GH,Ghana
GIB,GI,Gibraltar
GRE,GR,Greece
GRN,GD,Grenada
GUM,GU,Guam
GUA,GT,Guatemala
GUI,GN,Guinea
GNB,GW,Guinea-Bissau
GUY,GY,Guyana
HAI,HT,Haiti
HON,HN,Honduras
HKG,HK,Hong Kong
HUN,HU,Hungary
ISL,IS,Iceland
IND,IN,India
IDN,ID,Indonesia
IRN,IR,Iran
IRQ,IQ,Iraq
IRL,IE,Ireland
ISR,IL,Israel
ITA,IT,Italy
JAM,JM,Jamaica
JPN,JP,Japan
JOR,JO,Jordan
KAZ,KZ,Kazakhstan
KEN,KE,Kenya
KIR,KI,Kiribati
PRK,KP,North Korea
KOR,KR,South Korea
KOS,XK,Kosovo
KUW,KW,Kuwait
KGZ,KG,Kyrgyzstan
LAO,LA,Laos
LVA,LV,Latvia
LBN,LB,Lebanon
LES,LS,Lesotho
LBR,LR,Liberia
LBY,LY,Libya
LIE,LI,Liechtenstein
LTU,LT,Lithuania
LUX,LU,Luxembourg
MAC,MO,Macau
MAD,MG,Madagascar
MWI,MW,Malawi
MAS,MY,Malaysia
MDV,MV,Maldives
MLI,ML,Mali
MLT,MT,Malta
MHL,MH,Marshall Islands
MTN,MR,Mauritania
MRI,MU,Mauritius
MEX,MX,Mexico
FSM,FM,Micronesia
MDA,MD,Moldova
MCO,MC,Monaco
MNG,MN,Mongolia
MNE,ME,Montenegro
MSR,MS,Montserrat
MAR,MA,Morocco
MOZ,MZ,Mozambique
MYA,MM,Myanmar
NAM,NA,Namibia
NRU,NR,Nauru
NEP,NP,Nepal
NED,NL,Netherlands
NCL,NC,New Caledonia
NZL,NZ,New Zealand
NCA,NI,Nicaragua
NIG,NE,Niger
NGA,NG,Nigeria
MNP,MP,Northern Mariana Islands
MKD,MK,North Macedonia
NOR,NO,Norway
OMA,OM,Oman
PAK,PK,Pakistan
PLW,PW,Palau
PLE,PS,Palestine
PAN,PA,Panama
PNG,PG,Papua New Guinea
PAR,PY,Paraguay
PER,PE,Peru
PHI,PH,Philippines
POL,PL,Poland
POR,PT,Portugal
PUR,PR,Puerto Rico
QAT,QA,Qatar
ROU,RO,Romania
RUS,RU,Russia
RWA,RW,Rwanda
SKN,KN,Saint Kitts and Nevis
LCA,LC,Saint Lucia
VIN,VC,Saint Vincent and the Grenadines
SAM,WS,Samoa
SMR,SM,San Marino
STP,ST,São Tomé and Príncipe
KSA,SA,Saudi Arabia
SEN,SN,Senegal
SRB,RS,Serbia
SEY,SC,Seychelles
SLE,SL,Sierra Leone
SGP,SG,Singapore
SVK,SK,Slovakia
SVN,SI,Slovenia
SOL,SB,Solomon Islands
SOM,SO,Somalia
RSA,ZA,South Africa
SSD,SS,South Sudan
ESP,ES,Spain
SRI,LK,Sri Lanka
SDN,SD,Sudan
SUR,SR,Suriname
SWE,SE,Sweden
SUI,CH,Switzerland
SYR,SY,Syria
TPE,TW,Chinese Taipei
TJK,TJ,Tajikistan
TAN,TZ,Tanzania
THA,TH,Thailand
TLS,TL,Timor-Leste
TOG,TG,Togo
TGA,TO,Tonga
TRI,TT,Trinidad and Tobago
TUN,TN,Tunisia
TUR,TR,Türkiye
TKM,TM,Turkmenistan
TCA,TC,Turks and Caicos Islands
TUV,TV,Tuvalu
UGA,UG,Uganda
UKR,UA,Ukraine
ARE,AE,United Arab Emirates
USA,US,United States
VIR,VI,US Virgin Islands
URU,UY,Uruguay
UZB,UZ,Uzbekistan
VAN,VU,Vanuatu
VEN,VE,Venezuela
VIE,VN,Vietnam
ZAM,ZM,Zambia
ZWE,ZW,Zimbabwe
`.trim();

// 영국 홈네이션: ISO2가 없으므로 특수 국기 이모지를 직접 지정
const HOME_NATIONS = [
  { code: "ENG", iso2: "", name: "England", flag: "🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}" },
  { code: "SCO", iso2: "", name: "Scotland", flag: "🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}" },
  { code: "WAL", iso2: "", name: "Wales", flag: "🏴\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}" },
  { code: "NIR", iso2: "", name: "Northern Ireland", flag: "🇬🇧" },
];

function iso2ToFlag(iso2) {
  return iso2
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(0x1f1e6 + c.charCodeAt(0) - 65));
}

const fromCsv = RAW.split("\n").map((line) => {
  const [code, iso2, ...rest] = line.split(",");
  const name = rest.join(",").trim();
  return { code: code.trim(), iso2: iso2.trim(), name, flag: iso2ToFlag(iso2.trim()) };
});

const all = [...fromCsv, ...HOME_NATIONS].sort((a, b) => a.name.localeCompare(b.name));

const ts = `// 자동 생성 파일 (scripts/gen-countries.mjs). 직접 수정하지 마세요.
export interface Country {
  /** FIFA 3-letter code */
  code: string;
  /** ISO 3166-1 alpha-2 (홈네이션 등은 빈 문자열) */
  iso2: string;
  /** 영문 국가명 */
  name: string;
  /** 국기 이모지 */
  flag: string;
}

export const COUNTRIES: Country[] = ${JSON.stringify(all, null, 2)};

export const COUNTRY_BY_CODE: Record<string, Country> = Object.fromEntries(
  COUNTRIES.map((c) => [c.code, c])
);
`;

writeFileSync(new URL("../src/data/countries.ts", import.meta.url), ts);
console.log(`generated ${all.length} countries → src/data/countries.ts`);
