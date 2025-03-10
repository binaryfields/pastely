package config

import (
	"fmt"
	"log/slog"
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	ServerHost     string
	ServerPort     uint16
	DatabaseURL    string
	LogLevel       slog.Level
	RequestTimeout time.Duration
}

func LoadConfig(configFile string) (*Config, error) {
	err := godotenv.Load(configFile)
	if err != nil {
		return nil, fmt.Errorf("failed to load environment variables: %w", err)
	}

	httpPort, err := getEnvInt("SERVER_PORT", 8000)
	if err != nil {
		return nil, err
	}

	if httpPort < 1 || httpPort > 65535 {
		return nil, fmt.Errorf("invalid value for %s: %d", "SERVER_PORT", httpPort)
	}

	dbPort, err := getEnvInt("DB_PORT", 5432)
	if err != nil {
		return nil, err
	}

	requestTimeout, err := getEnvInt("REQUEST_TIMEOUT", 5)
	if err != nil {
		return nil, err
	}

	if requestTimeout < 1 || requestTimeout > 65535 {
		return nil, fmt.Errorf("invalid value for %s: %d", "REQUEST_TIMEOUT", requestTimeout)
	}

	dbURL := fmt.Sprintf("postgres://%s:%s@%s:%d/%s?sslmode=disable",
		getEnv("DB_USER", "postgres"), getEnv("DB_PASSWORD", "password"), getEnv("DB_HOST", "localhost"), uint16(dbPort), getEnv("DB_NAME", "pastely"))

	return &Config{
		ServerHost:     getEnv("SERVER_HOST", "localhost"),
		ServerPort:     uint16(httpPort),
		DatabaseURL:    dbURL,
		LogLevel:       parseLevel(getEnv("LOG_LEVEL", "info")),
		RequestTimeout: time.Duration(requestTimeout) * time.Second,
	}, nil
}

func getEnv(key, defaultVal string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return defaultVal
}

func getEnvInt(key string, defaultValue int) (int, error) {
	valueText := os.Getenv(key)
	if valueText == "" {
		return defaultValue, nil
	}

	value, err := strconv.Atoi(valueText)
	if err != nil {
		return 0, fmt.Errorf("invalid value for %s: %w", key, err)
	}

	return value, nil
}

func parseLevel(level string) slog.Level {
	switch level {
	case "debug":
		return slog.LevelDebug
	case "info":
		return slog.LevelInfo
	case "warn":
		return slog.LevelWarn
	case "error":
		return slog.LevelError
	default:
		return slog.LevelInfo
	}
}
