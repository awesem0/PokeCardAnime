# Medical ID

Static, private Medical ID page for printed cards.

Live profile: https://awesem0.github.io/PokeCardAnime/medical/

Generator: https://awesem0.github.io/PokeCardAnime/medical/make.html

This folder is a standalone GitHub Pages site, same hosting as `/lovepoke/` and `/customcard/`. The buyer's medical details are stored **only** in the URL fragment after `#`. Browsers do not send the fragment to the server.

The profile page draws the card from those link details. There are no stored card images.

## Fragment format

```
https://awesem0.github.io/PokeCardAnime/medical/#MEDICAL-ID~n=Jane%20Example~dob=01/01/1980~bt=O+~c=Type%201%20Diabetes,Asthma~a=Penicillin,Peanuts~m=Insulin,Inhaler~ice=John%20(Husband)%2007700900123~gp=Example%20Surgery%2001632960000
```

Rules:

- The fragment starts with `MEDICAL-ID`.
- Fields are separated by `~`.
- Each field is `key=value`.
- Values are human-readable. Spaces are `%20`. `/`, `+`, commas, and parentheses stay unencoded so a phone scanner preview can still be read with no internet.
- Condition, allergy, and medication lists are stored without spaces after commas, so a typical profile stays compact.
- The parser also accepts unencoded spaces and percent-encoded `/`, `+`, and commas.
- Unknown keys are ignored. Missing keys are shown as not listed.
- Older links may still include `card=<id>`. That field is ignored.
- `~`, `#`, and `=` inside a value must be percent-encoded.
- This is not Base64.

| Key | Meaning |
| --- | --- |
| `n` | Full name |
| `dob` | Date of birth, usually `DD/MM/YYYY` |
| `bt` | Blood type, for example `O+` |
| `c` | Conditions, comma separated |
| `a` | Allergies, comma separated |
| `m` | Medications, comma separated |
| `ice` | Emergency contact, including a phone number if possible |
| `gp` | GP or surgery, including a phone number if possible |

A typical full profile URL is under 250 characters.

## QR codes

`make.html` uses the local `vendor/qrcode.js` library (MIT, Kazuhiko Arase). Error correction is **L**. Keep extra wording short if you need a smaller code.

`demo_qr.png` is the example profile pointing at the live URL.

## Privacy

- No analytics
- No CDN fonts, scripts, or images. Inter is vendored locally under the SIL Open Font License.
- Optional service worker caches the page after the first visit so a later scan can open offline
- Pages are marked `noindex`
