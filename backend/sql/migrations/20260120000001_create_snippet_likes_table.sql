-- +goose Up
CREATE TABLE snippet_likes (
    snippet_id VARCHAR(22) NOT NULL REFERENCES snippets(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (snippet_id, user_id)
);

-- +goose Down
DROP TABLE IF EXISTS snippet_likes;
