// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

/**
 * @title OrderStorage
 * @dev Smart contract for storing e-commerce orders on the blockchain
 * @notice This contract is deployed on Sepolia testnet for educational purposes in 2026
 */
contract OrderStorage {
    
    // Enum for order status
    enum OrderStatus {
        Pending,
        Paid,
        Processing,
        Shipped,
        Delivered,
        Cancelled,
        Refunded
    }
    
    // Struct to store order details
    struct Order {
        uint256 orderId;
        address buyer;
        string[] productIds;
        uint256[] quantities;
        uint256 totalAmount;
        uint256 timestamp;
        OrderStatus status;
        string shippingAddress;
        string contactEmail;
        bytes32 transactionHash;
    }
    
    // State variables
    string public constant version = "2026";
    uint256 private orderCounter;
    address public owner;
    
    // Mappings
    mapping(uint256 => Order) public orders;
    mapping(address => uint256[]) public userOrders;
    mapping(bytes32 => uint256) public transactionToOrder;
    
    // Events
    event OrderCreated(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 totalAmount,
        uint256 timestamp
    );
    
    event OrderStatusUpdated(
        uint256 indexed orderId,
        OrderStatus oldStatus,
        OrderStatus newStatus,
        uint256 timestamp
    );
    
    event PaymentReceived(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 amount,
        bytes32 transactionHash
    );
    
    event OrderRefunded(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 refundAmount
    );
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    modifier orderExists(uint256 _orderId) {
        require(_orderId > 0 && _orderId <= orderCounter, "Order does not exist");
        _;
    }
    
    modifier onlyBuyer(uint256 _orderId) {
        require(orders[_orderId].buyer == msg.sender, "Only buyer can call this function");
        _;
    }
    
    // Constructor
    constructor() {
        owner = msg.sender;
        orderCounter = 0;
    }
    
    /**
     * @dev Create a new order
     * @param _productIds Array of product IDs
     * @param _quantities Array of quantities for each product
     * @param _totalAmount Total amount in wei
     * @param _shippingAddress Shipping address
     * @param _contactEmail Contact email
     * @return orderId The ID of the created order
     */
    function createOrder(
        string[] memory _productIds,
        uint256[] memory _quantities,
        uint256 _totalAmount,
        string memory _shippingAddress,
        string memory _contactEmail
    ) public payable returns (uint256) {
        require(_productIds.length > 0, "No products in order");
        require(_productIds.length == _quantities.length, "Product and quantity arrays must match");
        require(_totalAmount > 0, "Total amount must be greater than 0");
        require(msg.value >= _totalAmount, "Insufficient payment");
        require(bytes(_shippingAddress).length > 0, "Shipping address required");
        
        orderCounter++;
        uint256 newOrderId = orderCounter;
        
        Order storage newOrder = orders[newOrderId];
        newOrder.orderId = newOrderId;
        newOrder.buyer = msg.sender;
        newOrder.productIds = _productIds;
        newOrder.quantities = _quantities;
        newOrder.totalAmount = _totalAmount;
        newOrder.timestamp = block.timestamp;
        newOrder.status = OrderStatus.Paid;
        newOrder.shippingAddress = _shippingAddress;
        newOrder.contactEmail = _contactEmail;
        newOrder.transactionHash = keccak256(abi.encodePacked(
            msg.sender,
            block.timestamp,
            newOrderId
        ));
        
        userOrders[msg.sender].push(newOrderId);
        transactionToOrder[newOrder.transactionHash] = newOrderId;
        
        // Refund excess payment
        if (msg.value > _totalAmount) {
            (bool success, ) = payable(msg.sender).call{value: msg.value - _totalAmount}("");
            require(success, "Transfer failed");
        }
        
        emit OrderCreated(
            newOrderId,
            msg.sender,
            _totalAmount,
            block.timestamp
        );
        
        emit PaymentReceived(
            newOrderId,
            msg.sender,
            _totalAmount,
            newOrder.transactionHash
        );
        
        return newOrderId;
    }
    
    /**
     * @dev Update order status (only owner)
     * @param _orderId Order ID
     * @param _newStatus New status
     */
    function updateOrderStatus(
        uint256 _orderId,
        OrderStatus _newStatus
    ) public onlyOwner orderExists(_orderId) {
        Order storage order = orders[_orderId];
        OrderStatus oldStatus = order.status;
        
        require(oldStatus != _newStatus, "New status must be different");
        require(
            uint256(_newStatus) > uint256(oldStatus) || 
            _newStatus == OrderStatus.Cancelled || 
            _newStatus == OrderStatus.Refunded,
            "Invalid status transition"
        );
        
        order.status = _newStatus;
        
        emit OrderStatusUpdated(_orderId, oldStatus, _newStatus, block.timestamp);
    }
    
    /**
     * @dev Get order details
     * @param _orderId Order ID
     * @return Order struct
     */
    function getOrder(uint256 _orderId) public view orderExists(_orderId) returns (Order memory) {
        return orders[_orderId];
    }
    
    /**
     * @dev Get all orders for a user
     * @param _user User address
     * @return Array of order IDs
     */
    function getUserOrders(address _user) public view returns (uint256[] memory) {
        return userOrders[_user];
    }
    
    /**
     * @dev Get order count for a user
     * @param _user User address
     * @return Number of orders
     */
    function getUserOrderCount(address _user) public view returns (uint256) {
        return userOrders[_user].length;
    }
    
    /**
     * @dev Get total number of orders
     * @return Total orders
     */
    function getTotalOrders() public view returns (uint256) {
        return orderCounter;
    }
    
    /**
     * @dev Get order by transaction hash
     * @param _txHash Transaction hash
     * @return Order ID
     */
    function getOrderByTransaction(bytes32 _txHash) public view returns (uint256) {
        require(transactionToOrder[_txHash] > 0, "Transaction not found");
        return transactionToOrder[_txHash];
    }
    
    /**
     * @dev Refund an order
     * @param _orderId Order ID
     */
    function refundOrder(uint256 _orderId) public onlyOwner orderExists(_orderId) {
        Order storage order = orders[_orderId];
        require(
            order.status == OrderStatus.Paid || order.status == OrderStatus.Pending,
            "Cannot refund this order"
        );
        
        uint256 refundAmount = order.totalAmount;
        order.status = OrderStatus.Refunded;
        
        (bool success, ) = payable(order.buyer).call{value: refundAmount}("");
        require(success, "Transfer failed");
        
        emit OrderRefunded(_orderId, order.buyer, refundAmount);
        emit OrderStatusUpdated(_orderId, OrderStatus.Paid, OrderStatus.Refunded, block.timestamp);
    }
    
    /**
     * @dev Confirm delivery of an order (only buyer)
     * @param _orderId Order ID
     */
    function confirmDelivery(uint256 _orderId) public onlyBuyer(_orderId) orderExists(_orderId) {
        Order storage order = orders[_orderId];
        require(order.status == OrderStatus.Shipped, "Order must be Shipped to confirm delivery");
        
        order.status = OrderStatus.Delivered;
        
        emit OrderStatusUpdated(_orderId, OrderStatus.Shipped, OrderStatus.Delivered, block.timestamp);
    }
    
    /**
     * @dev Withdraw contract balance (only owner)
     */
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");
        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Transfer failed");
    }
    
    /**
     * @dev Get contract balance
     * @return Contract balance in wei
     */
    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev Check if order exists
     * @param _orderId Order ID
     * @return Boolean indicating if order exists
     */
    function orderExistsCheck(uint256 _orderId) public view returns (bool) {
        return _orderId > 0 && _orderId <= orderCounter;
    }
    
    /**
     * @dev Get order status as string
     * @param _orderId Order ID
     * @return Status string
     */
    function getOrderStatusString(uint256 _orderId) public view orderExists(_orderId) returns (string memory) {
        OrderStatus status = orders[_orderId].status;
        
        if (status == OrderStatus.Pending) return "Pending";
        if (status == OrderStatus.Paid) return "Paid";
        if (status == OrderStatus.Processing) return "Processing";
        if (status == OrderStatus.Shipped) return "Shipped";
        if (status == OrderStatus.Delivered) return "Delivered";
        if (status == OrderStatus.Cancelled) return "Cancelled";
        if (status == OrderStatus.Refunded) return "Refunded";
        
        return "Unknown";
    }
    
    // Fallback function to receive ETH
    receive() external payable {
        revert("Use createOrder function to send ETH");
    }
    
    fallback() external payable {
        revert("Use createOrder function to send ETH");
    }
}