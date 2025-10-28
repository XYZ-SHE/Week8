window.addEventListener('load', function () {

    //Open and connect socket
    let socket = io();
    //Listen for confirmation of connection
    socket.on('connect', function () {
        console.log("Connected");
    });

    /* --- Code to RECEIVE a socket message from the server --- */
    let chatBox = document.getElementById('chat-box-msgs');

    //Listen for messages named 'msg' from the server
    socket.on('msg', function (data) {
        console.log("Message arrived!");
        console.log(data);

        // --- New message display logic ---
        // Create a container for the whole message
        let msgContainer = document.createElement('div');
        msgContainer.classList.add('message-item');

        // Create and add the name element
        let nameEl = document.createElement('span');
        nameEl.classList.add('message-name');
        
        // Use 'Anonymous' if name is empty
        let name = data.name || "Anonymous";
        nameEl.textContent = name + ": ";
        msgContainer.appendChild(nameEl);

        // Check if the data contains a text message or an image
        if (data.msg) {
            // It's a text message
            let msgEl = document.createElement('span');
            msgEl.classList.add('message-text');
            msgEl.textContent = data.msg;
            msgContainer.appendChild(msgEl);

        } else if (data.img) {
            // It's an image message
            // Add a line break after the name for images
            msgContainer.appendChild(document.createElement('br')); 
            
            let imgEl = document.createElement('img');
            imgEl.classList.add('message-image');
            imgEl.src = data.img; // Set the src to the Base64 data URL
            msgContainer.appendChild(imgEl);
        }

        //Add the final message container to the page
        chatBox.appendChild(msgContainer);
        //Add a bit of auto scroll for the chat box
        chatBox.scrollTop = chatBox.scrollHeight;
    });

    /* --- Code to SEND a socket message to the Server --- */
    let nameInput = document.getElementById('name-input')
    let msgInput = document.getElementById('msg-input');
    let sendButton = document.getElementById('send-button');

    sendButton.addEventListener('click', function () {
        let curName = nameInput.value;
        let curMsg = msgInput.value;
        
        // Don't send empty messages
        if (!curMsg) {
            return;
        }

        let msgObj = { "name": curName, "msg": curMsg };

        //Send the message object to the server
        socket.emit('msg', msgObj);
        
        // Clear the message input
        msgInput.value = "";
    });
    
    // --- New code to handle image uploads ---
    let imageButton = document.getElementById('image-button');
    let imageInput = document.getElementById('image-input');

    // Trigger the hidden file input when the image button is clicked
    imageButton.addEventListener('click', function() {
        imageInput.click();
    });

    // Listen for when a file is selected
    imageInput.addEventListener('change', function() {
        let file = imageInput.files[0];
        if (!file) {
            return;
        }
        
        // Check if the file is an image
        if (!file.type.startsWith('image/')){
            console.log("Selected file is not an image.");
            // Reset the input value so the same file can be selected again
            imageInput.value = "";
            return;
        }

        // Use FileReader to read the file as a Base64 Data URL
        let reader = new FileReader();

        // Define what happens when the file is loaded
        reader.onload = function(e) {
            let imageDataUrl = e.target.result;
            let curName = nameInput.value;

            // Create a message object for the image
            let imgObj = { "name": curName, "img": imageDataUrl };

            //Send the image object to the server
            socket.emit('msg', imgObj);
        };

        // Read the file
        reader.readAsDataURL(file);

        // Reset the input value so the same file can be selected again
        imageInput.value = "";
    });

});
