package com.gaming.analytics.repository;

import com.gaming.analytics.model.Match;
import org.springframework.stereotype.Repository;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@Repository
public class MatchRepository {

    private static final String DB_URL =
            "jdbc:sqlite:C:/Users/HP/gaming_analytics.db";

    public List<Match> findAll() {
        List<Match> matches = new ArrayList<>();
        String sql = "SELECT * FROM matches ORDER BY id DESC";

        try (
                Connection connection = DriverManager.getConnection(DB_URL);
                Statement statement = connection.createStatement();
                ResultSet rs = statement.executeQuery(sql)
        ) {
            while (rs.next()) {
                matches.add(new Match(
                        rs.getInt("id"),
                        rs.getString("player"),
                        rs.getString("agent"),
                        rs.getString("map"),
                        rs.getInt("kills"),
                        rs.getInt("deaths"),
                        rs.getInt("assists"),
                        rs.getString("result"),
                        rs.getString("created_at")
                ));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Failed to fetch matches from SQLite: " + e.getMessage(), e);
        }

        return matches;
    }

    public Match saveMatch(Match match) {
        String sql = """
                INSERT INTO matches
                (player, agent, map, kills, deaths, assists, result, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', 'localtime'))
                """;

        try (Connection connection = DriverManager.getConnection(DB_URL);
             PreparedStatement statement = connection.prepareStatement(sql)) {

            statement.setString(1, match.getPlayer());
            statement.setString(2, match.getAgent());
            statement.setString(3, match.getMap());
            statement.setInt(4, match.getKills());
            statement.setInt(5, match.getDeaths());
            statement.setInt(6, match.getAssists());
            statement.setString(7, match.getResult());

            statement.executeUpdate();
            return match;

        } catch (SQLException e) {
            throw new RuntimeException("SQLite insert failed: " + e.getMessage(), e);
        }
    }
}
