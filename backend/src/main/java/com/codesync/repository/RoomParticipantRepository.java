package com.codesync.repository;

import com.codesync.model.Room;
import com.codesync.model.RoomParticipant;
import com.codesync.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoomParticipantRepository extends JpaRepository<RoomParticipant, UUID> {
    List<RoomParticipant> findByRoom(Room room);
    List<RoomParticipant> findByUser(User user);
    Optional<RoomParticipant> findByRoomAndUser(Room room, User user);
    Optional<RoomParticipant> findByRoomAndUserAndIsOnlineTrue(Room room, User user);
    boolean existsByRoomAndUser(Room room, User user);
    void deleteByRoomAndUser(Room room, User user);
}

