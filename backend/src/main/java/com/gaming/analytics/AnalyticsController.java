package com.gaming.analytics;

import com.gaming.analytics.model.Match;
import com.gaming.analytics.repository.MatchRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class AnalyticsController {

    private final MatchRepository matchRepository;

    public AnalyticsController(MatchRepository matchRepository) {
        this.matchRepository = matchRepository;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "Gaming Analytics API is running");
    }

    @GetMapping("/matches")
    public List<Match> getMatches() {
        return matchRepository.findAll();
    }

    @PostMapping("/matches")
    public List<Match> addMatch(@RequestBody Match match) {
        if (match.getPlayer() == null || match.getPlayer().trim().isEmpty()
                || match.getAgent() == null || match.getMap() == null
                || match.getResult() == null
                || match.getKills() < 0 || match.getDeaths() < 0 || match.getAssists() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please submit valid match fields.");
        }

        try {
            matchRepository.saveMatch(match);
            return matchRepository.findAll();
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, e.getMessage(), e);
        }
    }
}
