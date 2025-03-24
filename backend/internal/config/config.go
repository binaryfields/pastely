package config

import (
	"fmt"
	"log"
	"os"
	"pastely/internal/httpx"
	"time"

	"gopkg.in/yaml.v3"
)

type Config struct {
	Server   httpx.ServerConfig
	Database struct {
		URL string
	}
	Auth struct {
		Issuer        string        `yaml:"issuer"`
		Secret        string        `yaml:"secret"`
		AccessExpiry  time.Duration `yaml:"access_expiry"`
		RefreshExpiry time.Duration `yaml:"refresh_expiry"`
	}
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
		log.Fatalf("failed to load config %s: %s", path, err.Error())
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

	if c.Auth.Issuer == "" {
		c.Auth.Issuer = "pastely-api"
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
	if c.Database.URL == "" {
		return fmt.Errorf("database URL cannot be empty")
	}
	if c.Auth.Secret == "" {
		return fmt.Errorf("JWT secret cannot be empty")
	}
	if c.Auth.AccessExpiry <= 0 {
		return fmt.Errorf("JWT expiry must be positive")
	}
	return nil
}
