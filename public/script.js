const socket = io();

let localStream;
let peerConnection;
let roomId = "";

const statusText = document.getElementById("status");

const servers = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

function joinRoom(){

    roomId = document.getElementById("roomInput").value;

    if(roomId === ""){

        alert("Enter Room ID");
        return; }

        socket.emit("join-room", roomId);
    
        statusText.innerText = "Joined Room";
    }
    
    async function createPeerConnection(){
    
        peerConnection = new RTCPeerConnection(servers);
    
        localStream.getTracks().forEach(track => {
    
            peerConnection.addTrack(track, localStream);
        });
    
        peerConnection.ontrack = (event) => {
    
            const audio = document.createElement("audio");
    
            audio.srcObject = event.streams[0];
    
            audio.autoplay = true;document.body.appendChild(audio);

            statusText.innerText = "Connected";
        };
    
        peerConnection.onicecandidate = (event) => {
    
            if(event.candidate){
    
                socket.emit("ice-candidate", {
                    roomId,
                    candidate:event.candidate
                });
            }
        };
    }
    
    async function startCall(){
    
        localStream = await navigator.mediaDevices.getUserMedia({
            audio:true
        });
    
        await createPeerConnection(); const offer = await peerConnection.createOffer();

        await peerConnection.setLocalDescription(offer);
    
        socket.emit("offer", {
            roomId,
            offer
        });
    }
    
    socket.on("offer", async (offer) => {
    
        localStream = await navigator.mediaDevices.getUserMedia({
            audio:true
        });
    
        await createPeerConnection();
    
        await peerConnection.setRemoteDescription(offer);
    
        const answer = await peerConnection.createAnswer();

        await peerConnection.setLocalDescription(answer);
    
        socket.emit("answer", {
            roomId,
            answer
        });
    });
    
    socket.on("answer", async (answer) => {
    
        await peerConnection.setRemoteDescription(answer);
    });
    
    socket.on("ice-candidate", async (candidate) => {try{

        await peerConnection.addIceCandidate(candidate);

    }catch(error){

        console.log(error);
    }
});