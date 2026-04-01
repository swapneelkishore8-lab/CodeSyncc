package com.codesync.controller;

import com.codesync.dto.RoomRequest;
import com.codesync.dto.RoomResponse;
import com.codesync.model.User;
import com.codesync.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @PostMapping
    public ResponseEntity<RoomResponse> createRoom(
            @Valid @RequestBody RoomRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(roomService.createRoom(request, user.getId()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<RoomResponse>> getMyRooms(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(roomService.getMyRooms(user.getId()));
    }

    @GetMapping
    public ResponseEntity<List<RoomResponse>> getPublicRooms() {
        return ResponseEntity.ok(roomService.getPublicRooms());
    }

    @GetMapping("/{roomCode}")
    public ResponseEntity<RoomResponse> getRoom(@PathVariable String roomCode) {
        return ResponseEntity.ok(roomService.getRoom(roomCode));
    }

    @PostMapping("/{roomCode}/join")
    public ResponseEntity<Void> joinRoom(
            @PathVariable String roomCode,
            @AuthenticationPrincipal User user) {
        roomService.joinRoom(roomCode, user.getId());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{roomCode}/leave")
    public ResponseEntity<Void> leaveRoom(
            @PathVariable String roomCode,
            @AuthenticationPrincipal User user) {
        roomService.leaveRoom(roomCode, user.getId());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{roomId}")
    public ResponseEntity<Void> deleteRoom(
            @PathVariable UUID roomId,
            @AuthenticationPrincipal User user) {
        roomService.deleteRoom(roomId, user.getId());
        return ResponseEntity.noContent().build();
    }
}

