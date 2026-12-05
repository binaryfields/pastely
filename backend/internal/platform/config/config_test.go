package config

import (
	"testing"
	"time"
)

func validConfig() *Config {
	c := &Config{}
	c.setDefaults()
	c.Database.User, c.Database.Password, c.Database.Database = "u", "p", "d"
	c.Auth.Secret = "secret"
	c.Auth.AccessExpiry = time.Hour
	return c
}

func TestValidateWeb(t *testing.T) {
	tests := []struct {
		name    string
		web     WebConfig
		wantErr bool
	}{
		{"web off", WebConfig{}, false},
		{"https origin", WebConfig{Dir: "dist", PublicURL: "https://pastely.example"}, false},
		{"http origin with port", WebConfig{Dir: "dist", PublicURL: "http://localhost:8000"}, false},
		{"missing public url", WebConfig{Dir: "dist"}, true},
		{"relative public url", WebConfig{Dir: "dist", PublicURL: "/pastely"}, true},
		{"other scheme", WebConfig{Dir: "dist", PublicURL: "ftp://pastely.example"}, true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			c := validConfig()
			c.Web = tt.web
			if err := c.validate(); (err != nil) != tt.wantErr {
				t.Errorf("validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
