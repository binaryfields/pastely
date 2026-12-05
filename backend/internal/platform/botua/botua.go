// Package botua recognizes link unfurlers: the crawlers that fetch a page to build a preview card
// when someone pastes a link into a chat or social app.
package botua

import "strings"

// unfurlers holds lowercase User-Agent fragments of known link-preview crawlers.
var unfurlers = []string{
	"applebot",
	"bingbot",
	"discordbot",
	"embedly",
	"facebookexternalhit",
	"facebot",
	"googlebot",
	"linkedinbot",
	"mastodon",
	"pinterestbot",
	"redditbot",
	"skypeuripreview",
	"slack-imgproxy",
	"slackbot",
	"telegrambot",
	"twitterbot",
	"whatsapp",
}

// IsUnfurler reports whether the User-Agent belongs to a known link-preview crawler.
func IsUnfurler(userAgent string) bool {
	ua := strings.ToLower(userAgent)
	for _, fragment := range unfurlers {
		if strings.Contains(ua, fragment) {
			return true
		}
	}
	return false
}
