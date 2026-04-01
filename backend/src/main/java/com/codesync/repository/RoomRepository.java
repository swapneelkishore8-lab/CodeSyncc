package com.codesync.repository;

import com.codesync.model.Room;
import com.codesync.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoomRepository extends JpaRepository<Room, UUID> {
    Optional<Room> findByRoomCode(String roomCode);
    
    List<Room> findByOwner(User owner);
    
    List<Room> findByIsPublicTrue();
    
    @Query("SELECT r FROM Room r WHERE r.isPublic = true AND r.id IN " +
           "(SELECT rp.room.id FROM RoomParticipant rp WHERE rp.user = :user)")
    List<Room> findPublicRoomsJoinedByUser(User user);
    
    boolean existsByRoomCode(String roomCode);
}

