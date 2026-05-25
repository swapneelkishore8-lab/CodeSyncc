package com.codesync.service;

import com.codesync.dto.RoomRequest;
import com.codesync.dto.RoomResponse;
import com.codesync.dto.UserResponse;
import com.codesync.model.Room;
import com.codesync.model.RoomParticipant;
import com.codesync.model.User;
import com.codesync.repository.RoomParticipantRepository;
import com.codesync.repository.RoomRepository;
import com.codesync.repository.UserRepository;
import com.codesync.util.LanguageDefaults;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final SecureRandom random = new SecureRandom();

    private static final String ROOM_CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int ROOM_CODE_LENGTH = 8;

    @Transactional
    public RoomResponse createRoom(RoomRequest request, UUID ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String roomCode = generateUniqueRoomCode();
        String language = LanguageDefaults.normalize(request.getLanguage());

        Room room = Room.builder()
                .roomCode(roomCode)
                .name(request.getName())
                .owner(owner)
                .language(language)
                .currentCode(LanguageDefaults.getDefaultCode(language))
                .isPublic(request.getIsPublic())
                .maxParticipants(request.getMaxParticipants())
                .build();

        room = roomRepository.save(room);

        // Add owner as participant
        RoomParticipant participant = RoomParticipant.builder()
                .room(room)
                .user(owner)
                .cursorColor("#00FF94")
                .isOnline(true)
                .build();
        participantRepository.save(participant);

        return mapToRoomResponse(room);
    }

    public List<RoomResponse> getMyRooms(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<Room> ownedRooms = roomRepository.findByOwner(user);
        List<RoomParticipant> participatedRooms = participantRepository.findByUser(user);
        
        List<Room> allRooms = new java.util.ArrayList<>(ownedRooms);
        for (RoomParticipant p : participatedRooms) {
            if (!allRooms.contains(p.getRoom())) {
                allRooms.add(p.getRoom());
            }
        }
        
        return allRooms.stream()
                .map(this::mapToRoomResponse)
                .collect(Collectors.toList());
    }

    public List<RoomResponse> getPublicRooms() {
        return roomRepository.findByIsPublicTrue().stream()
                .map(this::mapToRoomResponse)
                .collect(Collectors.toList());
    }

    public RoomResponse getRoom(String roomCode) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        return mapToRoomResponse(room);
    }

    @Transactional
    public void joinRoom(String roomCode, UUID userId) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!participantRepository.existsByRoomAndUser(room, user)) {
            if (room.getMaxParticipants() != null && 
                participantRepository.findByRoom(room).size() >= room.getMaxParticipants()) {
                throw new RuntimeException("Room is full");
            }
            
            RoomParticipant participant = RoomParticipant.builder()
                    .room(room)
                    .user(user)
                    .cursorColor(getRandomColor())
                    .isOnline(true)
                    .build();
            participantRepository.save(participant);
        }
    }

    @Transactional
    public void leaveRoom(String roomCode, UUID userId) {
        Room room = roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        participantRepository.deleteByRoomAndUser(room, user);
    }

    @Transactional
    public void deleteRoom(UUID roomId, UUID userId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        
        if (!room.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Not authorized to delete this room");
        }
        
        roomRepository.delete(room);
    }

    private String generateUniqueRoomCode() {
        String code;
        do {
            code = generateRoomCode();
        } while (roomRepository.existsByRoomCode(code));
        return code;
    }

    private String generateRoomCode() {
        StringBuilder sb = new StringBuilder(ROOM_CODE_LENGTH);
        for (int i = 0; i < ROOM_CODE_LENGTH; i++) {
            sb.append(ROOM_CODE_CHARS.charAt(random.nextInt(ROOM_CODE_CHARS.length())));
        }
        return sb.toString();
    }

    private String getRandomColor() {
        String[] colors = {"#00FF94", "#00D4FF", "#FF4466", "#FFB800", "#7C3AED"};
        return colors[random.nextInt(colors.length)];
    }

    private RoomResponse mapToRoomResponse(Room room) {
        List<RoomParticipant> participants = participantRepository.findByRoom(room);
        
        return RoomResponse.builder()
                .id(room.getId())
                .roomCode(room.getRoomCode())
                .name(room.getName())
                .language(LanguageDefaults.normalize(room.getLanguage()))
                .isPublic(room.getIsPublic())
                .maxParticipants(room.getMaxParticipants())
                .currentCode(room.getCurrentCode())
                .participantCount(participants.size())
                .owner(UserResponse.builder()
                        .id(room.getOwner().getId())
                        .username(room.getOwner().getUsername())
                        .email(room.getOwner().getEmail())
                        .build())
                .createdAt(room.getCreatedAt())
                .lastActive(room.getLastActive())
                .build();
    }
}

