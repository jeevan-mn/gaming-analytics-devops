
package com.gaming;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

public class App {

    private static final double SUSPICIOUS_THRESHOLD = 15.0;

    private static final HttpClient HTTP_CLIENT =
            HttpClient.newHttpClient();

    public static void main(String[] args) {

        System.out.println("   ____                  _               ");
        System.out.println("  / ___| __ _ _ __ ___  (_)_ __   __ _   ");
        System.out.println(" | |  _ / _` | '_ ` _ \\ | | '_ \\ / _` |  ");
        System.out.println(" | |_| | (_| | | | | | || | | | | (_| |  ");
        System.out.println("  \\____|\\__,_|_| |_| |_||_|_| |_|\\__, |  ");
        System.out.println("                                 |___/   ");
        System.out.println("  >> DEVSECOPS PIPELINE: VERIFIED & LIVE <<\n");

        Path file = Path.of(
                args.length > 0 ? args[0] : "data/matches.csv"
        );

        try {
            List<Player> players = readPlayers(file);

            if (players.isEmpty()) {
                System.out.println("No valid player records found.");
                return;
            }

            List<Player> ranked = rankPlayers(players);

            System.out.println("\n===== GAMING ANALYTICS REPORT =====");
            System.out.println("RANK | PLAYER | WIN RATE | KILLS/MATCH | SCORE");

            for (int i = 0; i < ranked.size(); i++) {
                Player p = ranked.get(i);

                System.out.printf(
                        "%d | %s | %.2f%% | %.2f | %.2f%n",
                        i + 1,
                        p.name,
                        p.winRate(),
                        p.killsPerMatch(),
                        p.score()
                );
            }

            List<String> alerts = detectSuspiciousActivity(players);

            System.out.println("\n===== SUSPICIOUS ACTIVITY =====");

            if (alerts.isEmpty()) {
                System.out.println("No unusual activity detected.");
            } else {
                alerts.forEach(System.out::println);
            }

            String webhook = System.getenv("DISCORD_WEBHOOK_URL");

            if (webhook != null && !webhook.isBlank()) {
                sendDiscord(webhook, createMessage(ranked, alerts));
            } else {
                System.out.println(
                        "\nDiscord webhook not configured. " +
                        "Set DISCORD_WEBHOOK_URL first."
                );
            }

        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    static List<Player> readPlayers(Path file) throws IOException {

        List<Player> players = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        List<String> lines = Files.readAllLines(file);

        for (int i = 0; i < lines.size(); i++) {

            String line = lines.get(i).trim();

            if (line.isEmpty() ||
                    line.toLowerCase().startsWith("player,")) {
                continue;
            }

            String[] data = line.split(",", -1);

            if (data.length != 4) {
                System.out.println(
                        "Invalid CSV format at line " + (i + 1)
                );
                continue;
            }

            try {
                String name = data[0].trim();
                int matches = Integer.parseInt(data[1].trim());
                int wins = Integer.parseInt(data[2].trim());
                int kills = Integer.parseInt(data[3].trim());

                if (name.isBlank() ||
                        matches <= 0 ||
                        wins < 0 ||
                        wins > matches ||
                        kills < 0) {

                    System.out.println(
                            "Invalid values at line " + (i + 1)
                    );
                    continue;
                }

                if (!seen.add(name.toLowerCase(Locale.ROOT))) {
                    System.out.println(
                            "Duplicate player skipped: " + name
                    );
                    continue;
                }

                players.add(
                        new Player(name, matches, wins, kills)
                );

            } catch (NumberFormatException e) {
                System.out.println(
                        "Invalid numeric data at line " + (i + 1)
                );
            }
        }

        return players;
    }

    static List<Player> rankPlayers(List<Player> players) {

        List<Player> ranked = new ArrayList<>(players);

        ranked.sort(
                Comparator.comparingDouble(Player::score).reversed()
        );

        return ranked;
    }

    static List<String> detectSuspiciousActivity(List<Player> players) {

        List<String> alerts = new ArrayList<>();

        for (Player p : players) {

            if (p.killsPerMatch() > SUSPICIOUS_THRESHOLD) {

                alerts.add(
                        "Review " + p.name +
                        ": unusually high kills per match (" +
                        String.format(
                                Locale.US,
                                "%.2f",
                                p.killsPerMatch()
                        ) +
                        "). Manual review required."
                );
            }
        }

        return alerts;
    }

    static String createMessage(
            List<Player> ranked,
            List<String> alerts) {

        StringBuilder message = new StringBuilder();

        message.append("🎮 **GAMING ANALYTICS UPDATE**\n\n");

        message.append("🏆 Top Player: **")
                .append(ranked.get(0).name)
                .append("**\n\n");

        message.append("📊 **PLAYER LEADERBOARD**\n");

        for (int i = 0; i < Math.min(3, ranked.size()); i++) {

            Player p = ranked.get(i);

            message.append(i + 1)
                    .append(". **")
                    .append(p.name)
                    .append("** | Win Rate: ")
                    .append(String.format(Locale.US, "%.2f%%", p.winRate()))
                    .append(" | Kills/Match: ")
                    .append(String.format(Locale.US, "%.2f", p.killsPerMatch()))
                    .append("\n");
        }

        message.append("\n⚠️ **SUSPICIOUS ACTIVITY**\n");

        if (alerts.isEmpty()) {
            message.append("No unusual activity detected.");
        } else {
            for (String alert : alerts) {
                message.append("⚠️ ")
                        .append(alert)
                        .append("\n");
            }
        }

        return message.toString();
    }

    static void sendDiscord(String webhook, String message)
            throws IOException, InterruptedException {

        String escaped = message
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");

        String body = "{\"content\":\"" + escaped + "\"}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(webhook))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();

        HttpResponse<String> response =
                HTTP_CLIENT.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

        if (response.statusCode() >= 200 &&
                response.statusCode() < 300) {

            System.out.println(
                    "Discord notification sent successfully!"
            );

        } else {
            System.out.println(
                    "Discord notification failed! HTTP Status: " +
                    response.statusCode()
            );

            System.out.println("Discord response: " + response.body());
        }
    }

    static class Player {

        String name;
        int matches;
        int wins;
        int kills;

        Player(String name, int matches, int wins, int kills) {
            this.name = name;
            this.matches = matches;
            this.wins = wins;
            this.kills = kills;
        }

        double winRate() {
            return (double) wins / matches * 100.0;
        }

        double killsPerMatch() {
            return (double) kills / matches;
        }

        double score() {
            return winRate() * 0.6 +
                    killsPerMatch() * 0.4;
        }
    }
}
