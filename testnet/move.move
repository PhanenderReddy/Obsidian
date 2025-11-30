module trading_leaderboard::leaderboard {
    use std::vector;
    use std::signer;
    use aptos_framework::account;
    use aptos_framework::coin;
    use aptos_framework::timestamp;

    const E_NOT_AUTHORIZED: u64 = 1;
    const E_INVALID_TRADER: u64 = 2;
    const E_INSUFFICIENT_DATA: u64 = 3;
    const MAX_LEADERBOARD_SIZE: u64 = 1000;

    #[resource_group_member(group = aptos_framework::object::ObjectGroup)]
    struct TraderStats has key {
        trader_id: address,
        total_profit: u64,
        total_loss: u64,
        win_count: u64,
        loss_count: u64,
        total_trades: u64,
        current_streak: u64,
        max_win_streak: u64,
        max_loss_streak: u64,
        avg_win_amount: u64,
        avg_loss_amount: u64,
        most_traded_pair: String,
        account_size: u64,
        initial_balance: u64,
        current_balance: u64,
        last_updated: u64,
        trading_days: u64,
    }

    struct Leaderboard has key {
        top_traders: vector<address>,
        last_updated: u64,
        total_traders: u64,
    }

    struct TradingEvent has drop, store {
        trader: address,
        symbol: String,
        pnl: u64,
        is_win: bool,
        timestamp: u64,
        trade_type: String,
    }

    #[event]
    struct LeaderboardUpdated has drop, store {
        top_trader: address,
        total_profit: u64,
        timestamp: u64,
    }

    // Initialize the leaderboard
    fun init_module(account: &signer) {
        let leaderboard = Leaderboard {
            top_traders: vector::empty(),
            last_updated: timestamp::now_seconds(),
            total_traders: 0,
        };
        move_to(account, leaderboard);
    }

    // Register a new trader
    public entry fun register_trader(
        trader: &signer,
        account_size: u64,
        initial_balance: u64
    ) acquires Leaderboard {
        let trader_addr = signer::address_of(trader);
        
        if (!exists<TraderStats>(trader_addr)) {
            let stats = TraderStats {
                trader_id: trader_addr,
                total_profit: 0,
                total_loss: 0,
                win_count: 0,
                loss_count: 0,
                total_trades: 0,
                current_streak: 0,
                max_win_streak: 0,
                max_loss_streak: 0,
                avg_win_amount: 0,
                avg_loss_amount: 0,
                most_traded_pair: String::utf8(b"BTCUSD"),
                account_size,
                initial_balance,
                current_balance: initial_balance,
                last_updated: timestamp::now_seconds(),
                trading_days: 0,
            };
            move_to(trader, stats);
            
            // Update leaderboard
            let leaderboard_ref = borrow_global_mut<Leaderboard>(@trading_leaderboard);
            leaderboard_ref.total_traders = leaderboard_ref.total_traders + 1;
        }
    }

    // Record a trade and update trader statistics
    public entry fun record_trade(
        trader: address,
        symbol: String,
        pnl: u64,
        is_win: bool,
        trade_type: String
    ) acquires Leaderboard, TraderStats {
        assert!(exists<TraderStats>(trader), E_INVALID_TRADER);
        
        let trader_stats = borrow_global_mut<TraderStats>(trader);
        let current_time = timestamp::now_seconds();
        
        // Update basic stats
        trader_stats.total_trades = trader_stats.total_trades + 1;
        trader_stats.last_updated = current_time;
        
        if (is_win) {
            trader_stats.win_count = trader_stats.win_count + 1;
            trader_stats.total_profit = trader_stats.total_profit + pnl;
            
            // Update win streak
            if (trader_stats.current_streak >= 0) {
                trader_stats.current_streak = trader_stats.current_streak + 1;
            } else {
                trader_stats.current_streak = 1;
            }
            trader_stats.max_win_streak = if (trader_stats.current_streak > trader_stats.max_win_streak) {
                trader_stats.current_streak
            } else {
                trader_stats.max_win_streak
            };
            
            // Update average win
            trader_stats.avg_win_amount = (trader_stats.avg_win_amount * (trader_stats.win_count - 1) + pnl) / trader_stats.win_count;
        } else {
            trader_stats.loss_count = trader_stats.loss_count + 1;
            trader_stats.total_loss = trader_stats.total_loss + pnl;
            
            // Update loss streak
            if (trader_stats.current_streak <= 0) {
                trader_stats.current_streak = trader_stats.current_streak - 1;
            } else {
                trader_stats.current_streak = -1;
            }
            trader_stats.max_loss_streak = if (trader_stats.current_streak < trader_stats.max_loss_streak) {
                trader_stats.current_streak
            } else {
                trader_stats.max_loss_streak
            };
            
            // Update average loss
            trader_stats.avg_loss_amount = (trader_stats.avg_loss_amount * (trader_stats.loss_count - 1) + pnl) / trader_stats.loss_count;
        }
        
        // Update most traded pair (simplified - in production would track frequency)
        trader_stats.most_traded_pair = symbol;
        
        // Emit trading event
        let event = TradingEvent {
            trader,
            symbol,
            pnl,
            is_win,
            timestamp: current_time,
            trade_type,
        };
        
        // Update leaderboard
        update_leaderboard(trader);
    }

    // Update trader balance
    public entry fun update_balance(
        trader: address,
        new_balance: u64
    ) acquires TraderStats {
        assert!(exists<TraderStats>(trader), E_INVALID_TRADER);
        
        let trader_stats = borrow_global_mut<TraderStats>(trader);
        trader_stats.current_balance = new_balance;
        trader_stats.last_updated = timestamp::now_seconds();
    }

    // Update the leaderboard rankings
    fun update_leaderboard(trader: address) acquires Leaderboard {
        let leaderboard_ref = borrow_global_mut<Leaderboard>(@trading_leaderboard);
        
        // Check if trader is already in leaderboard
        let trader_index = find_trader_index(&leaderboard_ref.top_traders, trader);
        
        if (option::is_some(&trader_index)) {
            // Trader exists, remove and re-insert to maintain order
            vector::remove(&mut leaderboard_ref.top_traders, option::destroy_some(trader_index));
        }
        
        // Insert trader in correct position based on profit
        insert_trader_by_rank(&mut leaderboard_ref.top_traders, trader);
        
        // Maintain max size
        if (vector::length(&leaderboard_ref.top_traders) > MAX_LEADERBOARD_SIZE) {
            vector::remove(&mut leaderboard_ref.top_traders, vector::length(&leaderboard_ref.top_traders) - 1);
        }
        
        leaderboard_ref.last_updated = timestamp::now_seconds();
        
        // Emit leaderboard update event
        if (vector::length(&leaderboard_ref.top_traders) > 0) {
            let top_trader = vector::borrow(&leaderboard_ref.top_traders, 0);
            let top_stats = borrow_global<TraderStats>(*top_trader);
            emit(LeaderboardUpdated {
                top_trader: *top_trader,
                total_profit: top_stats.total_profit,
                timestamp: timestamp::now_seconds(),
            });
        }
    }

    // Helper function to find trader index
    fun find_trader_index(traders: &vector<address>, trader: address): Option<u64> {
        let i = 0;
        let len = vector::length(traders);
        while (i < len) {
            if (*vector::borrow(traders, i) == trader) {
                return option::some(i)
            };
            i = i + 1;
        };
        option::none()
    }

    // Helper function to insert trader by rank
    fun insert_trader_by_rank(traders: &mut vector<address>, trader: address) {
        if (!exists<TraderStats>(trader)) {
            return
        };
        
        let trader_stats = borrow_global<TraderStats>(trader);
        let trader_profit = trader_stats.total_profit - trader_stats.total_loss;
        
        let i = 0;
        let len = vector::length(traders);
        while (i < len) {
            let current_trader = *vector::borrow(traders, i);
            let current_stats = borrow_global<TraderStats>(current_trader);
            let current_profit = current_stats.total_profit - current_stats.total_loss;
            
            if (trader_profit > current_profit) {
                vector::insert(traders, i, trader);
                return
            };
            i = i + 1;
        };
        
        // If we get here, trader goes at the end
        vector::push_back(traders, trader);
    }

    // View functions for getting leaderboard data
    
    public fun get_top_traders(limit: u64): vector<address> acquires Leaderboard {
        let leaderboard_ref = borrow_global<Leaderboard>(@trading_leaderboard);
        let len = vector::length(&leaderboard_ref.top_traders);
        let actual_limit = if (limit < len) { limit } else { len };
        
        let result = vector::empty();
        let i = 0;
        while (i < actual_limit) {
            vector::push_back(&mut result, *vector::borrow(&leaderboard_ref.top_traders, i));
            i = i + 1;
        };
        result
    }

    public fun get_trader_stats(trader: address): TraderStats acquires TraderStats {
        assert!(exists<TraderStats>(trader), E_INVALID_TRADER);
        *borrow_global<TraderStats>(trader)
    }

    public fun get_trader_rank(trader: address): u64 acquires Leaderboard {
        let leaderboard_ref = borrow_global<Leaderboard>(@trading_leaderboard);
        let trader_index = find_trader_index(&leaderboard_ref.top_traders, trader);
        
        if (option::is_some(&trader_index)) {
            option::destroy_some(trader_index) + 1
        } else {
            0 // Not in leaderboard
        }
    }

    public fun calculate_win_rate(trader: address): u64 acquires TraderStats {
        assert!(exists<TraderStats>(trader), E_INVALID_TRADER);
        let stats = borrow_global<TraderStats>(trader);
        
        if (stats.total_trades == 0) {
            0
        } else {
            (stats.win_count * 100) / stats.total_trades
        }
    }

    public fun calculate_profit_percentage(trader: address): u64 acquires TraderStats {
        assert!(exists<TraderStats>(trader), E_INVALID_TRADER);
        let stats = borrow_global<TraderStats>(trader);
        
        if (stats.initial_balance == 0) {
            0
        } else {
            let net_profit = stats.current_balance - stats.initial_balance;
            (net_profit * 100) / stats.initial_balance
        }
    }
}