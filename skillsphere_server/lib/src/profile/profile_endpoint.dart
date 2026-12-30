import 'package:serverpod/serverpod.dart';

import '../generated/protocol.dart';

/// Stores per-user SkillSphere profile data (onboarding answers, assessment
/// results, roadmap progress) as a JSON document.
class ProfileEndpoint extends Endpoint {
  String _userId(Session session) {
    final userId = session.authenticated?.userIdentifier;
    if (userId == null) {
      throw Exception('Not authenticated');
    }
    return userId;
  }

  Future<StudentProfile?> getProfile(Session session) async {
    final userId = _userId(session);
    return StudentProfile.db.findFirstRow(
      session,
      where: (t) => t.userIdentifier.equals(userId),
    );
  }

  Future<StudentProfile> saveProfile(Session session, String data) async {
    final userId = _userId(session);
    final now = DateTime.now().toUtc();
    final existing = await StudentProfile.db.findFirstRow(
      session,
      where: (t) => t.userIdentifier.equals(userId),
    );
    if (existing == null) {
      return StudentProfile.db.insertRow(
        session,
        StudentProfile(
          userIdentifier: userId,
          data: data,
          createdAt: now,
          updatedAt: now,
        ),
      );
    }
    existing
      ..data = data
      ..updatedAt = now;
    return StudentProfile.db.updateRow(session, existing);
  }
}
