const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs/promises');
const path = require('path');
require('dotenv').config();

const app = express();

const PORT = Number(process.env.PORT || 3000);

const JWT_SECRET =
  process.env.JWT_SECRET ||
  'CHANGE_THIS_SECRET_IN_PRODUCTION';

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB = {
  users: [],
  favorites: {},
  recent: {},
  settings: {},
};

/* =====================================================
   MIDDLEWARE
===================================================== */

app.use(helmet());

app.use(
  cors({
    origin: true,
  })
);

app.use(
  express.json({
    limit: '100kb',
  })
);


/* =====================================================
   DATABASE
===================================================== */

async function ensureDatabase() {
  await fs.mkdir(DATA_DIR, {
    recursive: true,
  });

  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(
      DB_FILE,
      JSON.stringify(DEFAULT_DB, null, 2),
      'utf8'
    );
  }
}


async function readDatabase() {
  await ensureDatabase();

  const content =
    await fs.readFile(
      DB_FILE,
      'utf8'
    );

  return JSON.parse(content);
}


async function writeDatabase(database) {
  await ensureDatabase();

  const tempFile =
    `${DB_FILE}.tmp`;

  await fs.writeFile(
    tempFile,
    JSON.stringify(
      database,
      null,
      2
    ),
    'utf8'
  );

  await fs.rename(
    tempFile,
    DB_FILE
  );
}


/* =====================================================
   HELPERS
===================================================== */

function createId() {
  return (
    `${Date.now()}_` +
    Math.random()
      .toString(36)
      .slice(2, 12)
  );
}


function normalizeEmail(email) {
  return String(email || '')
    .trim()
    .toLowerCase();
}


function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}


function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
    },
    JWT_SECRET,
    {
      expiresIn: '30d',
    }
  );
}


/* =====================================================
   AUTH MIDDLEWARE
===================================================== */

function requireAuth(
  req,
  res,
  next
) {
  const authorization =
    req.headers.authorization || '';

  const match =
    authorization.match(
      /^Bearer\s+(.+)$/i
    );

  if (!match) {
    return res.status(401).json({
      error:
        'Authentication required',
    });
  }

  try {
    const decoded =
      jwt.verify(
        match[1],
        JWT_SECRET
      );

    req.user = decoded;

    next();
  } catch {
    return res.status(401).json({
      error:
        'Invalid or expired token',
    });
  }
}


/* =====================================================
   HEALTH
===================================================== */

app.get(
  '/health',
  (_req, res) => {
    res.json({
      ok: true,
      service:
        'weatherapp-server',
      time:
        new Date().toISOString(),
    });
  }
);


/* =====================================================
   REGISTER
===================================================== */

app.post(
  '/api/auth/register',
  async (req, res) => {
    try {
      const name =
        String(
          req.body.name || ''
        ).trim();

      const email =
        normalizeEmail(
          req.body.email
        );

      const password =
        req.body.password;

      if (!name) {
        return res.status(400).json({
          error:
            'Name is required',
        });
      }

      if (
        !email ||
        !email.includes('@')
      ) {
        return res.status(400).json({
          error:
            'Valid email is required',
        });
      }

      if (
        typeof password !==
          'string' ||
        password.length < 8
      ) {
        return res.status(400).json({
          error:
            'Password must be at least 8 characters',
        });
      }

      const database =
        await readDatabase();

      const existingUser =
        database.users.find(
          (user) =>
            user.email === email
        );

      if (existingUser) {
        return res.status(409).json({
          error:
            'Email already registered',
        });
      }

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );

      const user = {
        id: createId(),
        name,
        email,
        passwordHash,
        createdAt:
          new Date().toISOString(),
      };

      database.users.push(user);

      database.favorites[
        user.id
      ] = [];

      database.recent[
        user.id
      ] = [];

      database.settings[
        user.id
      ] = {
        theme: 'light',
        unit: 'C',
        language: 'en',
      };

      await writeDatabase(
        database
      );

      res.status(201).json({
        user: publicUser(user),
        token:
          createToken(user),
      });
    } catch (error) {
      console.error(
        'Register error:',
        error
      );

      res.status(500).json({
        error:
          'Registration failed',
      });
    }
  }
);


/* =====================================================
   LOGIN
===================================================== */

app.post(
  '/api/auth/login',
  async (req, res) => {
    try {
      const email =
        normalizeEmail(
          req.body.email
        );

      const password =
        req.body.password || '';

      const database =
        await readDatabase();

      const user =
        database.users.find(
          (item) =>
            item.email === email
        );

      if (!user) {
        return res.status(401).json({
          error:
            'Invalid email or password',
        });
      }

      const passwordMatches =
        await bcrypt.compare(
          password,
          user.passwordHash
        );

      if (!passwordMatches) {
        return res.status(401).json({
          error:
            'Invalid email or password',
        });
      }

      res.json({
        user:
          publicUser(user),
        token:
          createToken(user),
      });
    } catch (error) {
      console.error(
        'Login error:',
        error
      );

      res.status(500).json({
        error: 'Login failed',
      });
    }
  }
);


/* =====================================================
   CURRENT USER
===================================================== */

app.get(
  '/api/me',
  requireAuth,
  async (req, res) => {
    try {
      const database =
        await readDatabase();

      const user =
        database.users.find(
          (item) =>
            item.id ===
            req.user.sub
        );

      if (!user) {
        return res.status(404).json({
          error:
            'User not found',
        });
      }

      res.json({
        user:
          publicUser(user),
      });
    } catch (error) {
      console.error(
        'Me error:',
        error
      );

      res.status(500).json({
        error:
          'Unable to get profile',
      });
    }
  }
);


/* =====================================================
   PROFILE
===================================================== */

app.put(
  '/api/profile',
  requireAuth,
  async (req, res) => {
    try {
      const database =
        await readDatabase();

      const user =
        database.users.find(
          (item) =>
            item.id ===
            req.user.sub
        );

      if (!user) {
        return res.status(404).json({
          error:
            'User not found',
        });
      }

      if (
        req.body.name !==
        undefined
      ) {
        const name =
          String(
            req.body.name
          ).trim();

        if (
          name.length < 2 ||
          name.length > 60
        ) {
          return res
            .status(400)
            .json({
              error:
                'Name must contain 2 to 60 characters',
            });
        }

        user.name = name;
      }

      await writeDatabase(
        database
      );

      res.json({
        user:
          publicUser(user),
      });
    } catch (error) {
      console.error(
        'Profile error:',
        error
      );

      res.status(500).json({
        error:
          'Profile update failed',
      });
    }
  }
);


/* =====================================================
   SYNC ALL USER DATA
===================================================== */

app.get(
  '/api/sync',
  requireAuth,
  async (req, res) => {
    try {
      const database =
        await readDatabase();

      const userId =
        req.user.sub;

      res.json({
        favorites:
          database.favorites[
            userId
          ] || [],

        recent:
          database.recent[
            userId
          ] || [],

        settings:
          database.settings[
            userId
          ] || {
            theme: 'light',
            unit: 'C',
            language: 'en',
          },
      });
    } catch (error) {
      console.error(
        'Sync error:',
        error
      );

      res.status(500).json({
        error:
          'Sync failed',
      });
    }
  }
);


/* =====================================================
   FAVORITES
===================================================== */

app.put(
  '/api/favorites',
  requireAuth,
  async (req, res) => {
    try {
      if (
        !Array.isArray(
          req.body.favorites
        )
      ) {
        return res.status(400).json({
          error:
            'favorites must be an array',
        });
      }

      const database =
        await readDatabase();

      const favorites =
        req.body.favorites.slice(
          0,
          20
        );

      database.favorites[
        req.user.sub
      ] = favorites;

      await writeDatabase(
        database
      );

      res.json({
        favorites,
      });
    } catch (error) {
      console.error(
        'Favorites error:',
        error
      );

      res.status(500).json({
        error:
          'Favorites update failed',
      });
    }
  }
);


/* =====================================================
   RECENT
===================================================== */

app.put(
  '/api/recent',
  requireAuth,
  async (req, res) => {
    try {
      if (
        !Array.isArray(
          req.body.recent
        )
      ) {
        return res.status(400).json({
          error:
            'recent must be an array',
        });
      }

      const database =
        await readDatabase();

      const recent =
        req.body.recent.slice(
          0,
          20
        );

      database.recent[
        req.user.sub
      ] = recent;

      await writeDatabase(
        database
      );

      res.json({
        recent,
      });
    } catch (error) {
      console.error(
        'Recent error:',
        error
      );

      res.status(500).json({
        error:
          'Recent update failed',
      });
    }
  }
);


/* =====================================================
   SETTINGS
===================================================== */

app.put(
  '/api/settings',
  requireAuth,
  async (req, res) => {
    try {
      const database =
        await readDatabase();

      const oldSettings =
        database.settings[
          req.user.sub
        ] || {};

      const settings = {
        theme:
          [
            'light',
            'dark',
            'system',
          ].includes(
            req.body.theme
          )
            ? req.body.theme
            : oldSettings.theme ||
              'light',

        unit:
          ['C', 'F'].includes(
            req.body.unit
          )
            ? req.body.unit
            : oldSettings.unit ||
              'C',

        language:
          [
            'en',
            'fr',
            'ar',
          ].includes(
            req.body.language
          )
            ? req.body.language
            : oldSettings.language ||
              'en',
      };

      database.settings[
        req.user.sub
      ] = settings;

      await writeDatabase(
        database
      );

      res.json({
        settings,
      });
    } catch (error) {
      console.error(
        'Settings error:',
        error
      );

      res.status(500).json({
        error:
          'Settings update failed',
      });
    }
  }
);


/* =====================================================
   GEOCODING
===================================================== */

app.get(
  '/api/geocode',
  requireAuth,
  async (req, res) => {
    try {
      const name =
        String(
          req.query.name || ''
        ).trim();

      if (!name) {
        return res.status(400).json({
          error:
            'name is required',
        });
      }

      const response =
        await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            name
          )}&count=1&language=en&format=json`
        );

      if (!response.ok) {
        return res
          .status(502)
          .json({
            error:
              'Geocoding service unavailable',
          });
      }

      const data =
        await response.json();

      if (
        !data.results ||
        data.results.length === 0
      ) {
        return res.status(404).json({
          error:
            'City not found',
        });
      }

      const location =
        data.results[0];

      res.json({
        name:
          location.name,

        country:
          location.country || '',

        latitude:
          location.latitude,

        longitude:
          location.longitude,
      });
    } catch (error) {
      console.error(
        'Geocode error:',
        error
      );

      res.status(500).json({
        error:
          'Geocoding failed',
      });
    }
  }
);


/* =====================================================
   WEATHER
===================================================== */

app.get(
  '/api/weather',
  requireAuth,
  async (req, res) => {
    try {
      const {
        latitude,
        longitude,
      } = req.query;

      if (
        latitude === undefined ||
        longitude === undefined
      ) {
        return res.status(400).json({
          error:
            'latitude and longitude are required',
        });
      }

      const params =
        new URLSearchParams({
          latitude,
          longitude,

          current:
            'temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code,visibility',

          hourly:
            'temperature_2m,precipitation_probability,weather_code,relative_humidity_2m',

          daily:
            'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_probability_max',

          forecast_days:
            '7',

          timezone:
            'auto',
        });

      const response =
        await fetch(
          `https://api.open-meteo.com/v1/forecast?${params.toString()}`
        );

      if (!response.ok) {
        return res
          .status(502)
          .json({
            error:
              'Weather service unavailable',
          });
      }

      const data =
        await response.json();

      res.json(data);
    } catch (error) {
      console.error(
        'Weather error:',
        error
      );

      res.status(500).json({
        error:
          'Weather request failed',
      });
    }
  }
);


/* =====================================================
   404
===================================================== */

app.use(
  (_req, res) => {
    res.status(404).json({
      error:
        'Route not found',
    });
  }
);


/* =====================================================
   START
===================================================== */

ensureDatabase()
  .then(() => {
    app.listen(
      PORT,
      '0.0.0.0',
      () => {
        console.log('');
        console.log(
          '=========================================='
        );
        console.log(
          '   WeatherApp Backend'
        );
        console.log(
          '=========================================='
        );
        console.log(
          `   Local:   http://localhost:${PORT}`
        );
        console.log(
          `   Network: http://0.0.0.0:${PORT}`
        );
        console.log(
          '=========================================='
        );
        console.log('');
      }
    );
  })
  .catch((error) => {
    console.error(
      'Database initialization failed:',
      error
    );

    process.exit(1);
  });