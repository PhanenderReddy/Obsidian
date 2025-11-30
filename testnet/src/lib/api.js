import { supabase } from './supabaseClient';

// ==================== AUTHENTICATION SERVICES ====================

/**
 * Sign up a new user with email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @param {string} name - User's full name
 * @returns {Object} User data or error
 */
export const signUp = async (email, password, name) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          signup_date: new Date().toISOString(),
        },
      },
    });

    if (error) throw error;

    // Create user profile in the database
    if (data.user) {
      await createUserProfile(data.user.id, email, name);
    }

    return { success: true, data, message: 'Signup successful! Please check your email to verify.' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Sign in user with email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Object} Session data or error
 */
export const signIn = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Store user data in localStorage for quick access
    if (data.session) {
      localStorage.setItem('user', JSON.stringify({
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.full_name || 'User',
        token: data.session.access_token,
      }));
    }

    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Sign out the current user
 * @returns {Object} Success or error
 */
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    localStorage.removeItem('user');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get current authenticated user
 * @returns {Object} User data
 */
export const getCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return { success: true, data: data.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Reset user password
 * @param {string} email - User's email
 * @returns {Object} Success or error
 */
export const resetPassword = async (email) => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
    return { success: true, message: 'Password reset email sent!' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Sign in with Google OAuth
 * @returns {Object} Auth session or error
 */
export const signInWithGoogle = async () => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Sign in with Google using One Tap (on mobile/web)
 * @param {Object} credential - Google credential from One Tap
 * @returns {Object} Session data or error
 */
export const signInWithGoogleToken = async (credential) => {
  try {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: credential,
    });

    if (error) throw error;

    // Store user data in localStorage
    if (data.session) {
      localStorage.setItem('user', JSON.stringify({
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.full_name || 'User',
        avatar: data.user.user_metadata?.avatar_url,
        provider: 'google',
        token: data.session.access_token,
      }));
    }

    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Handle OAuth callback from Supabase
 * This is called automatically after Google redirects back to your app
 * @returns {Object} Session data or error
 */
export const handleOAuthCallback = async () => {
  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    if (data.session && data.session.user) {
      localStorage.setItem('user', JSON.stringify({
        id: data.session.user.id,
        email: data.session.user.email,
        name: data.session.user.user_metadata?.full_name || 'User',
        avatar: data.session.user.user_metadata?.avatar_url,
        provider: data.session.user.app_metadata?.provider || 'email',
        token: data.session.access_token,
      }));

      // Create or update user profile
      await createUserProfile(
        data.session.user.id,
        data.session.user.email,
        data.session.user.user_metadata?.full_name || 'User'
      );
    }

    return { success: true, data: data.session };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ==================== USER PROFILE SERVICES ====================

/**
 * Create a new user profile in the database
 * @param {string} userId - User's ID from auth
 * @param {string} email - User's email
 * @param {string} name - User's full name
 * @returns {Object} Profile data or error
 */
export const createUserProfile = async (userId, email, name) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .insert([
        {
          id: userId,
          email,
          name,
          created_at: new Date().toISOString(),
          status: 'active',
        },
      ]);

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get user profile by ID
 * @param {string} userId - User's ID
 * @returns {Object} Profile data or error
 */
export const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Update user profile
 * @param {string} userId - User's ID
 * @param {Object} updates - Profile fields to update
 * @returns {Object} Updated profile data or error
 */
export const updateUserProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ==================== EXAM SERVICES ====================

/**
 * Create a new exam attempt
 * @param {string} userId - User's ID
 * @param {Object} examData - Exam details
 * @returns {Object} Exam record or error
 */
export const createExamAttempt = async (userId, examData) => {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .insert([
        {
          user_id: userId,
          phase: examData.phase || 1,
          status: 'in_progress',
          start_time: new Date().toISOString(),
          trades: [],
          profit_target: examData.profitTarget || 10,
          max_loss: examData.maxLoss || -5,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Update exam attempt
 * @param {string} examId - Exam attempt ID
 * @param {Object} updates - Fields to update
 * @returns {Object} Updated exam data or error
 */
export const updateExamAttempt = async (examId, updates) => {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .update(updates)
      .eq('id', examId)
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get user's exam results
 * @param {string} userId - User's ID
 * @returns {Object} Array of exam results or error
 */
export const getUserExamResults = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('exam_attempts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ==================== TRADING METRICS SERVICES ====================

/**
 * Record a trade
 * @param {string} examId - Exam attempt ID
 * @param {Object} tradeData - Trade details
 * @returns {Object} Trade record or error
 */
export const recordTrade = async (examId, tradeData) => {
  try {
    const { data, error } = await supabase
      .from('trades')
      .insert([
        {
          exam_id: examId,
          type: tradeData.type, // 'buy' or 'sell'
          entry_price: tradeData.entryPrice,
          exit_price: tradeData.exitPrice,
          quantity: tradeData.quantity,
          profit_loss: tradeData.profitLoss,
          timestamp: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get trading metrics for an exam
 * @param {string} examId - Exam attempt ID
 * @returns {Object} Trading metrics or error
 */
export const getExamMetrics = async (examId) => {
  try {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .eq('exam_id', examId);

    if (error) throw error;

    // Calculate metrics
    const totalTrades = data.length;
    const winningTrades = data.filter(t => t.profit_loss > 0);
    const losingTrades = data.filter(t => t.profit_loss < 0);
    const totalProfit = data.reduce((sum, t) => sum + t.profit_loss, 0);
    const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;
    const avgWin = winningTrades.length > 0 
      ? winningTrades.reduce((sum, t) => sum + t.profit_loss, 0) / winningTrades.length
      : 0;
    const avgLoss = losingTrades.length > 0 
      ? losingTrades.reduce((sum, t) => sum + t.profit_loss, 0) / losingTrades.length
      : 0;

    return {
      success: true,
      data: {
        totalTrades,
        winningTrades: winningTrades.length,
        losingTrades: losingTrades.length,
        winRate,
        totalProfit,
        avgWin,
        avgLoss,
        profitFactor: avgWin !== 0 ? Math.abs(avgWin / avgLoss) : 0,
      },
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const apiMethods = {
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  resetPassword,
  signInWithGoogle,
  signInWithGoogleToken,
  handleOAuthCallback,
  createUserProfile,
  getUserProfile,
  updateUserProfile,
  createExamAttempt,
  updateExamAttempt,
  getUserExamResults,
  recordTrade,
  getExamMetrics,
};

export default apiMethods;
