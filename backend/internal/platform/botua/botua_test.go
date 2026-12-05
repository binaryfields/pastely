package botua

import "testing"

func TestIsUnfurler(t *testing.T) {
	tests := []struct {
		ua   string
		want bool
	}{
		{"Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)", true},
		{"facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", true},
		{"Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)", true},
		{"Twitterbot/1.0", true},
		{"WhatsApp/2.23.20.0", true},
		{"TelegramBot (like TwitterBot)", true},
		{"Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15", false},
		{"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148", false},
		{"", false},
	}
	for _, tt := range tests {
		if got := IsUnfurler(tt.ua); got != tt.want {
			t.Errorf("IsUnfurler(%q) = %v, want %v", tt.ua, got, tt.want)
		}
	}
}
