import Array "mo:core/Array";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Int "mo:core/Int";

actor {
  type LeaderboardEntry = {
    nickname : Text;
    score : Nat;
    timestamp : Int;
  };

  module LeaderboardEntry {
    public func compare(entry1 : LeaderboardEntry, entry2 : LeaderboardEntry) : Order.Order {
      if (entry1.score > entry2.score) { return #less };
      if (entry1.score < entry2.score) { return #greater };
      switch (Int.compare(entry2.timestamp, entry1.timestamp)) {
        case (#equal) { entry1.nickname.compare(entry2.nickname) };
        case (order) { order };
      };
    };
  };

  var entries : [LeaderboardEntry] = [{
    nickname = "Random Player";
    score = 9842;
    timestamp = 0;
  }];

  public shared ({ caller }) func submitScore(nickname : Text, score : Nat) : async () {
    let newEntry : LeaderboardEntry = {
      nickname;
      score;
      timestamp = Time.now();
    };
    entries := entries.concat([newEntry]);
  };

  public query ({ caller }) func getLeaderboard() : async [LeaderboardEntry] {
    entries.values().take(20).toArray().sort();
  };
};
