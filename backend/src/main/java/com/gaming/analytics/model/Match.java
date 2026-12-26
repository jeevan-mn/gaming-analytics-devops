package com.gaming.analytics.model;

public class Match {

    private int id;
    private String player;
    private String agent;
    private String map;
    private int kills;
    private int deaths;
    private int assists;
    private String result;
    private String createdAt;

    public Match() {
    }

    public Match(int id, String player, String agent, String map,
                 int kills, int deaths, int assists,
                 String result, String createdAt) {
        this.id = id;
        this.player = player;
        this.agent = agent;
        this.map = map;
        this.kills = kills;
        this.deaths = deaths;
        this.assists = assists;
        this.result = result;
        this.createdAt = createdAt;
    }

    public int getId() { return id; }
    public String getPlayer() { return player; }
    public String getAgent() { return agent; }
    public String getMap() { return map; }
    public int getKills() { return kills; }
    public int getDeaths() { return deaths; }
    public int getAssists() { return assists; }
    public String getResult() { return result; }
    public String getCreatedAt() { return createdAt; }

    public void setId(int id) { this.id = id; }
    public void setPlayer(String player) { this.player = player; }
    public void setAgent(String agent) { this.agent = agent; }
    public void setMap(String map) { this.map = map; }
    public void setKills(int kills) { this.kills = kills; }
    public void setDeaths(int deaths) { this.deaths = deaths; }
    public void setAssists(int assists) { this.assists = assists; }
    public void setResult(String result) { this.result = result; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}