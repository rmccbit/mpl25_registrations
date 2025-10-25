const mongoose = require('mongoose');

// ================= Player Schema =================
const playerSchema = new mongoose.Schema({
  name: { 
    type: String, 
    default: "",
    trim: true,
    maxlength: [100, 'Player name cannot exceed 100 characters']
  },
  phone: { 
    type: String, 
    default: "",
    trim: true,
    validate: {
      validator: function(v) {
        // Allow empty string or valid phone number
        return v === '' || /^[\+]?[1-9][\d]{0,15}$/.test(v);
      },
      message: 'Please provide a valid phone number'
    }
  },
  roll: { 
    type: String, 
    default: "",
    trim: true,
    maxlength: [20, 'Roll number cannot exceed 20 characters']
  },
  department: { 
    type: String, 
    default: "",
    trim: true,
    maxlength: [100, 'Department name cannot exceed 100 characters']
  },
  section: { 
    type: String, 
    default: "",
    trim: true,
    maxlength: [10, 'Section cannot exceed 10 characters']
  },
  year: { 
    type: String, 
    default: "",
    trim: true,
    validate: {
      validator: function(v) {
        // Allow empty string or valid year (1-4)
        return v === '' || /^[1-4]$/.test(v);
      },
      message: 'Year must be between 1 and 4'
    }
  }
}, {
  timestamps: false // We don't need timestamps for individual players
});

// ================= Team Schema =================
const teamSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Team name is required'],
    trim: true,
    minlength: [1, 'Team name cannot be empty'],
    maxlength: [100, 'Team name cannot exceed 100 characters'],
    validate: {
      validator: function(v) {
        return v.trim().length > 0;
      },
      message: 'Team name cannot be empty or contain only whitespace'
    }
  },
  players: {
    type: [playerSchema],
    default: [],
    validate: [
      {
        validator: function(players) {
          return players.length <= 10;
        },
        message: 'Maximum 10 players allowed per team'
      }
    ]
  },
  logo: {
    name: {
      type: String,
      default: 'Lions',
      trim: true
    },
    emoji: {
      type: String,
      default: '🦁',
      trim: true
    },
    color: {
      type: String,
      default: '#f59e0b',
      trim: true
    }
  },
  // Additional metadata
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
  
  // googleSheetsRowId: {
  //   type: String,
  //   trim: true
  // }
}, {
  timestamps: true, // Adds createdAt and updatedAt
  versionKey: false // Disable __v field
});

// ================= Indexes =================
teamSchema.index({ name: 1 });
teamSchema.index({ createdAt: -1 });
teamSchema.index({ isActive: 1 });

// ================= Virtual Fields =================
teamSchema.virtual('playerCount').get(function() {
  return this.players ? this.players.length : 0;
});

teamSchema.virtual('filledPlayerCount').get(function() {
  if (!this.players) return 0;
  return this.players.filter(player => player.name && player.name.trim()).length;
});

teamSchema.virtual('availableSlots').get(function() {
  return 10 - this.playerCount;
});

// ================= Instance Methods =================
teamSchema.methods.addPlayer = function(playerData) {
  if (this.players.length >= 10) {
    throw new Error('Maximum 10 players allowed per team');
  }
  
  this.players.push(playerData);
  return this.save();
};

teamSchema.methods.removePlayer = function(playerIndex) {
  if (playerIndex < 0 || playerIndex >= this.players.length) {
    throw new Error('Invalid player index');
  }
  
  this.players.splice(playerIndex, 1);
  return this.save();
};

teamSchema.methods.updatePlayer = function(playerIndex, playerData) {
  if (playerIndex < 0 || playerIndex >= this.players.length) {
    throw new Error('Invalid player index');
  }
  
  this.players[playerIndex] = { ...this.players[playerIndex], ...playerData };
  return this.save();
};

// ================= Static Methods =================
teamSchema.statics.findByName = function(name) {
  return this.findOne({ name: new RegExp(`^${name}$`, 'i') });
};

teamSchema.statics.getStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalTeams: { $sum: 1 },
        totalPlayers: { $sum: { $size: '$players' } },
        avgPlayersPerTeam: { $avg: { $size: '$players' } }
      }
    }
  ]);
  
  return stats[0] || { totalTeams: 0, totalPlayers: 0, avgPlayersPerTeam: 0 };
};

// ================= Pre-save Middleware =================
teamSchema.pre('save', function(next) {
  // Ensure team name is properly trimmed
  if (this.name) {
    this.name = this.name.trim();
  }
  
  // Ensure player data is properly trimmed
  if (this.players) {
    this.players.forEach(player => {
      Object.keys(player.toObject()).forEach(key => {
        if (typeof player[key] === 'string') {
          player[key] = player[key].trim();
        }
      });
    });
  }
  
  next();
});

// ================= Pre-update Middleware =================
teamSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  const update = this.getUpdate();
  
  if (update.name) {
    update.name = update.name.trim();
  }
  
  next();
});

// ================= Export =================
module.exports = mongoose.model('Team', teamSchema);
