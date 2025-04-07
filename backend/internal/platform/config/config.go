package config

import (
	"fmt"
	"log/slog"
	"os"
	"time"

	"pastely/internal/feature/auth"
	"pastely/internal/platform/database"
	"pastely/internal/platform/httpx"

	"gopkg.in/yaml.v3"
)

type Config struct {
	Server   httpx.ServerConfig `yaml:"server"`
	Database database.Config    `yaml:"database"`
	Auth     auth.JWTConfig     `yaml:"auth"`
}

func Load(path string) (*Config, error) {
	content, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("failed to read config file: %w", err)
	}

	config := &Config{}
	config.setDefaults()
	err = yaml.Unmarshal(content, config)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal config file: %w", err)
	}

	if err := config.validate(); err != nil {
		return nil, fmt.Errorf("configuration validation failed: %v", err)
	}

	return config, nil
}

func MustLoad(path string) *Config {
	config, err := Load(path)
	if err != nil {
		slog.Error("Failed to load config",
			slog.String("path", path),
			slog.String("error", err.Error()))
		os.Exit(1)
	}
	return config
}

func (c *Config) setDefaults() {
	if c.Server.Host == "" {
		c.Server.Host = "localhost"
	}
	if c.Server.Port == 0 {
		c.Server.Port = 8000
	}
	if c.Server.Timeout == 0 {
		c.Server.Timeout = time.Duration(30) * time.Second
	}

	if c.Database.Host == "" {
		c.Database.Host = "localhost"
	}
	if c.Database.Port == 0 {
		c.Database.Port = 5432
	}

	if c.Auth.Issuer == "" {
		c.Auth.Issuer = "pastely"
	}
	if c.Auth.AccessExpiry == 0 {
		c.Auth.AccessExpiry = time.Duration(24) * time.Hour
	}
	if c.Auth.RefreshExpiry == 0 {
		c.Auth.RefreshExpiry = time.Duration(24*30) * time.Hour
	}
}

func (c *Config) validate() error {
	if c.Server.Port < 0 || c.Server.Port > 65535 {
		return fmt.Errorf("server port must be between 0 and 65535")
	}
	if c.Server.Timeout < 0 {
		return fmt.Errorf("server timeout cannot be negative")
	}
	if c.Database.Host == "" {
		return fmt.Errorf("database host cannot be empty")
	}
	if c.Database.Port < 0 || c.Database.Port > 65535 {
		return fmt.Errorf("database port must be between 0 and 65535")
	}
	if c.Database.User == "" {
		return fmt.Errorf("database user cannot be empty")
	}
	if c.Database.Password == "" {
		return fmt.Errorf("database password cannot be empty")
	}
	if c.Database.Database == "" {
		return fmt.Errorf("database name cannot be empty")
	}
	if c.Auth.Secret == "" {
		return fmt.Errorf("Auth secret cannot be empty")
	}
	if c.Auth.AccessExpiry <= 0 {
		return fmt.Errorf("Auth expiry must be positive")
	}
	return nil
}
