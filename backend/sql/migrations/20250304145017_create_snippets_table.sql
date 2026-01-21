-- +goose Up
-- +goose StatementBegin
CREATE TABLE IF NOT EXISTS snippets (
    id VARCHAR(22) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    user_id BIGINT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_snippets_user_id ON snippets (user_id);

CREATE INDEX idx_snippets_expires_at ON snippets (expires_at);

CREATE INDEX idx_snippets_created_at ON snippets (created_at);

-- +goose StatementEnd
-- +goose Down
-- +goose StatementBegin
DROP INDEX IF EXISTS idx_snippets_user_id;

DROP INDEX IF EXISTS idx_snippets_expires_at;

DROP INDEX IF EXISTS idx_snippets_created_at;

DROP TABLE IF EXISTS snippets;

-- +goose StatementEnd
