package config

import (
	"fmt"
	"os"
	"strconv"

	"github.com/joho/godotenv"
)

type Config struct {
	ServerHost string
	ServerPort uint16
	DBHost     string
	DBPort     uint16
	DBUser     string
	DBPassword string
	DBName     string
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

	return &Config{
		ServerHost: getEnv("SERVER_HOST", "localhost"),
		ServerPort: uint16(httpPort),
		DBHost:     getEnv("DB_HOST", "localhost"),
		DBPort:     uint16(dbPort),
		DBUser:     getEnv("DB_USER", "postgres"),
		DBPassword: getEnv("DB_PASSWORD", "password"),
		DBName:     getEnv("DB_NAME", "pastely"),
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
