package config

import (
	"fmt"
	"log/slog"
	"net/url"
	"os"
	"time"

	"gopkg.in/yaml.v3"
)

type ServerConfig struct {
	Host    string        `yaml:"host"`
	Port    int           `yaml:"port"`
	Timeout time.Duration `yaml:"timeout"`
}

type DatabaseConfig struct {
	URL      string `yaml:"url"`
	Host     string `yaml:"host"`
	Port     int    `yaml:"port"`
	User     string `yaml:"user"`
	Password string `yaml:"password"`
	Database string `yaml:"database"`
	SSLMode  string `yaml:"ssl_mode"`
}

func (c DatabaseConfig) ConnectionURL() string {
	if c.URL != "" {
		return c.URL
	}
	sslMode := c.SSLMode
	if sslMode == "" {
		sslMode = "disable"
	}
	return fmt.Sprintf("postgres://%s:%s@%s:%d/%s?sslmode=%s",
		c.User, c.Password, c.Host, c.Port, c.Database, sslMode)
}

type JWTConfig struct {
	Issuer        string        `yaml:"issuer"`
	Secret        string        `yaml:"secret"`
	AccessExpiry  time.Duration `yaml:"access_expiry"`
	RefreshExpiry time.Duration `yaml:"refresh_expiry"`
}

// WebConfig turns on serving the built frontend (PRD §7.9). Dir is the frontend's dist directory;
// PublicURL is the site's absolute origin for canonical and Open Graph URLs. Empty Dir keeps the
// API-only behavior.
type WebConfig struct {
	Dir       string `yaml:"dir"`
	PublicURL string `yaml:"public_url"`
}

type Config struct {
	Server   ServerConfig   `yaml:"server"`
	Database DatabaseConfig `yaml:"database"`
	Auth     JWTConfig      `yaml:"auth"`
	Web      WebConfig      `yaml:"web"`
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

	config.applyEnvOverrides()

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

func (c *Config) applyEnvOverrides() {
	if v := os.Getenv("DATABASE_URL"); v != "" {
		c.Database.URL = v
	}
	if v := os.Getenv("PASTELY_JWT_SECRET"); v != "" {
		c.Auth.Secret = v
	}
	if v := os.Getenv("PASTELY_WEB_DIR"); v != "" {
		c.Web.Dir = v
	}
	if v := os.Getenv("PASTELY_PUBLIC_URL"); v != "" {
		c.Web.PublicURL = v
	}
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
	if c.Database.URL == "" {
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
	}
	if c.Auth.Secret == "" {
		return fmt.Errorf("Auth secret cannot be empty")
	}
	if c.Web.Dir != "" {
		u, err := url.Parse(c.Web.PublicURL)
		if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" {
			return fmt.Errorf("web public_url must be an absolute http(s) URL when web dir is set")
		}
	}
	if c.Auth.AccessExpiry <= 0 {
		return fmt.Errorf("Auth expiry must be positive")
	}
	return nil
}
