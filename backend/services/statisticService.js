import pool from "../config/db.js";

export async function getPlayerStatistics(userId) {
    const result = await pool.query(
        `INSERT INTO player_statistics (user_id)
         VALUES ($1)
         ON CONFLICT (user_id) DO NOTHING
         RETURNING user_id`,
        [userId],
    );

    const statistics = await pool.query(
        `SELECT
            total_kills AS "totalKills",
            total_deaths AS "totalDeaths",
            total_played AS "totalPlayed",
            total_wins AS "totalWins",
            total_draws AS "totalDraws",
            total_losses AS "totalLosses"
         FROM player_statistics
         WHERE user_id = $1`,
        [userId],
    );

    return statistics.rows[0];
}

export async function recordMatchStatistics(lobbyPlayers, winnerIds, isDraw) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (const player of lobbyPlayers) {
            if (!player.userId) continue;

            const result = getPlayerResult(player, winnerIds, isDraw);

            await client.query(
                `INSERT INTO player_statistics (
                    user_id,
                    total_kills,
                    total_deaths,
                    total_played,
                    total_wins,
                    total_draws,
                    total_losses
                )
                VALUES ($1, $2, $3, 1, $4, $5, $6)
                ON CONFLICT (user_id)
                DO UPDATE SET
                    total_kills = player_statistics.total_kills + EXCLUDED.total_kills,
                    total_deaths = player_statistics.total_deaths + EXCLUDED.total_deaths,
                    total_played = player_statistics.total_played + 1,
                    total_wins = player_statistics.total_wins + EXCLUDED.total_wins,
                    total_draws = player_statistics.total_draws + EXCLUDED.total_draws,
                    total_losses = player_statistics.total_losses + EXCLUDED.total_losses`,
                [
                    player.userId,
                    player.kills ?? 0,
                    player.deaths ?? 0,
                    result === "win" ? 1 : 0,
                    result === "draw" ? 1 : 0,
                    result === "loss" ? 1 : 0,
                ],
            );
        }

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

function getPlayerResult(player, winnerIds, isDraw) {
    if (isDraw) return "draw";
    return winnerIds.includes(player.id) ? "win" : "loss";
}
