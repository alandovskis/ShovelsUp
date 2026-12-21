//! Helpers shared by the web integration test binaries.

/// Raises the search rate limit for a test process unless the test already
/// pinned one.
///
/// Most integration tests drive the router without `ConnectInfo`, so their
/// requests all land in the rate limiter's shared `unknown` bucket. Every
/// test binary (and every nextest per-test process) uses the same Redis, so
/// at the production default of 60/min the suite trips its own limiter.
/// Tests that exercise the limiter set `RATE_LIMIT_SEARCH_RPM` themselves
/// before building state, and use unique peer IPs, so they are unaffected.
pub fn relax_search_rate_limit() {
    if std::env::var("RATE_LIMIT_SEARCH_RPM").is_err() {
        std::env::set_var("RATE_LIMIT_SEARCH_RPM", "1000000");
    }
}
