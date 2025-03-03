CREATE TABLE IF NOT EXISTS snippets (
    id VARCHAR(22) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TIMESTAMP NOT NULL,
    expires_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_snippets_created_at ON snippets(created_at);
CREATE INDEX idx_snippets_expires_at ON snippets(expires_at);
CREATE INDEX idx_snippets_user_id ON snippets(user_id);
