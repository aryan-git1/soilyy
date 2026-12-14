# Karnataka Soil Intelligence local prototype

## Run locally

From this directory, create a local Python environment, install the API and frontend dependencies, then start the site:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-dev.txt
npm install
npm start
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). `npm start` builds the Tailwind stylesheet locally and starts FastAPI on the loopback interface.

Run the backend regression tests with:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend\tests -v
```

The local backend uses SQLite at `backend\data\soil_intelligence.sqlite3` by default. Override the database file with the `DATABASE_PATH` environment variable. Passwords are hashed and sessions use HttpOnly cookies. Accounts use email and password; the local app does not offer Google OAuth.

District soil reports download directly as PDF files. Soil/fertility outputs and Karnataka crop rankings remain deterministic. An optional experimental Random Forest also provides separate crop suggestions from the Kaggle Crop Recommendation Dataset in `backend\ml_data`; its feature units, rainfall period, and provenance are unclear, it has not been validated for Karnataka, and its tree-vote shares are not calibrated probabilities. Ambient relative humidity and a separately mapped dataset-compatible rainfall value are required; soil moisture and annual rainfall are not substituted. The model skips suggestions when measurements are missing or outside the training data's observed feature ranges. District information is approximate prototype data and should be validated against authoritative datasets before production use.
